// ============================================
// CONTROLLER - server/controllers/eventController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { successResponse, errorResponse } = require('../utils/responseFormatter');
const notificationService = require('../services/notificationService');

exports.getUpcomingEvents = async (req, res) => {
  try {
    const user_uid = req.user?.uid;
    const nowTs = admin.firestore.Timestamp.fromDate(new Date());

    const snapshot = await db.collection('Events')
      .where('start_time', '>', nowTs)
      .where('private', '!=', true)
      .orderBy('start_time')
      .limit(50)
      .get();

    const events = await Promise.all(snapshot.docs.map(async (doc) => {
      const data = doc.data();
      let isRSVPed = false;

      if (user_uid) {
        const rsvpDoc = await db
          .collection('users')
          .doc(user_uid)
          .collection('RSVP')
          .doc(doc.id)
          .get();
        isRSVPed = rsvpDoc.exists;
      }

      return {
        id: doc.id,
        ...data,
        startTime: data.start_time?.toDate().toISOString(),
        endTime: data.end_time?.toDate().toISOString(),
        isRSVPed
      };
    }));

    res.json(successResponse(events));
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json(errorResponse('Failed to fetch events'));
  }
};

exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const eventDoc = await db.collection('Events').doc(id).get();

    if (!eventDoc.exists) {
      return res.status(404).json(errorResponse('Event not found'));
    }

    const data = eventDoc.data();
    res.json(successResponse({
      id: eventDoc.id,
      ...data,
      startTime: data.start_time?.toDate().toISOString(),
      endTime: data.end_time?.toDate().toISOString()
    }));
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json(errorResponse('Failed to fetch event'));
  }
};

exports.createEvent = async (req, res) => {
  try {
    const {
      facility_id,
      title,
      description,
      start_time,
      end_time,
      all_day,
      private: isPrivate,
      max_participants
    } = req.body;

    if (!facility_id || !title) {
      return res.status(400).json(errorResponse('Missing required fields'));
    }

    let startTs, endTs;
    if (all_day) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      startTs = admin.firestore.Timestamp.fromDate(today);
      endTs = admin.firestore.Timestamp.fromDate(new Date(tomorrow - 1));
    } else {
      if (!start_time || !end_time) {
        return res.status(400).json(errorResponse('Missing time fields'));
      }
      startTs = admin.firestore.Timestamp.fromDate(new Date(start_time));
      endTs = admin.firestore.Timestamp.fromDate(new Date(end_time));
    }

    const eventRef = await db.collection('Events').add({
      facility_id,
      title,
      description: description || '',
      all_day: all_day || false,
      private: isPrivate || false,
      max_participants: max_participants || null,
      current_participants: 0,
      attendance: 0,
      start_time: startTs,
      end_time: endTs,
      organizer_uid: req.user.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // Notify all users about new event
    if (!isPrivate) {
      const message = all_day
        ? `New all-day event: ${title}`
        : `New event: ${title} on ${new Date(start_time).toLocaleString()}`;
      
      await notificationService.sendToAll('event', message, {
        related_event_id: eventRef.id
      });
    }

    res.status(201).json(successResponse(
      { eventId: eventRef.id },
      'Event created successfully'
    ));
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json(errorResponse('Failed to create event'));
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    delete updates.created_at;
    delete updates.organizer_uid;
    updates.updated_at = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('Events').doc(id).update(updates);

    res.json(successResponse({ id }, 'Event updated successfully'));
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json(errorResponse('Failed to update event'));
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('Events').doc(id).delete();

    res.json(successResponse({ id }, 'Event deleted successfully'));
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json(errorResponse('Failed to delete event'));
  }
};

exports.rsvpToEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    const user_uid = req.user.uid;
    const { count } = req.body;

    if (!count || count < 1) {
      return res.status(400).json(errorResponse('Invalid count'));
    }

    const eventRef = db.collection('Events').doc(eventId);
    const rsvpRef = db.collection('users').doc(user_uid).collection('RSVP').doc(eventId);

    const rsvpDoc = await rsvpRef.get();
    if (rsvpDoc.exists) {
      return res.status(400).json(errorResponse('Already RSVPed to this event'));
    }

    await db.runTransaction(async (t) => {
      const eventDoc = await t.get(eventRef);
      if (!eventDoc.exists) throw new Error('Event not found');

      const eventData = eventDoc.data();
      const currentParticipants = eventData.current_participants || 0;

      // Check max capacity
      if (eventData.max_participants && currentParticipants + count > eventData.max_participants) {
        throw new Error('Event is full');
      }

      t.update(eventRef, {
        current_participants: currentParticipants + count,
        attendance: currentParticipants + count
      });

      t.set(rsvpRef, {
        event_id: eventId,
        event_title: eventData.title,
        event_start: eventData.start_time,
        count,
        created_at: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    res.json(successResponse({}, 'RSVP successful'));
  } catch (error) {
    console.error('RSVP error:', error);
    res.status(500).json(errorResponse(error.message || 'Failed to RSVP'));
  }
};

exports.cancelRsvp = async (req, res) => {
  try {
    const eventId = req.params.id;
    const user_uid = req.user.uid;

    const eventRef = db.collection('Events').doc(eventId);
    const rsvpRef = db.collection('users').doc(user_uid).collection('RSVP').doc(eventId);

    const rsvpDoc = await rsvpRef.get();
    if (!rsvpDoc.exists) {
      return res.status(400).json(errorResponse('No RSVP found'));
    }

    const count = rsvpDoc.data().count || 1;

    await db.runTransaction(async (t) => {
      const eventDoc = await t.get(eventRef);
      if (!eventDoc.exists) throw new Error('Event not found');

      const currentParticipants = eventDoc.data().current_participants || 0;
      t.update(eventRef, {
        current_participants: Math.max(0, currentParticipants - count),
        attendance: Math.max(0, currentParticipants - count)
      });

      t.delete(rsvpRef);
    });

    res.json(successResponse({}, 'RSVP cancelled'));
  } catch (error) {
    console.error('Cancel RSVP error:', error);
    res.status(500).json(errorResponse('Failed to cancel RSVP'));
  }
};

exports.getMyRsvps = async (req, res) => {
  try {
    const user_uid = req.user.uid;
    const snapshot = await db
      .collection('users')
      .doc(user_uid)
      .collection('RSVP')
      .get();

    const rsvps = snapshot.docs.map(doc => ({
      event_id: doc.id,
      ...doc.data(),
      event_start: doc.data().event_start?.toDate().toISOString(),
      created_at: doc.data().created_at?.toDate().toISOString()
    }));

    res.json(successResponse(rsvps));
  } catch (error) {
    console.error('Get RSVPs error:', error);
    res.status(500).json(errorResponse('Failed to fetch RSVPs'));
  }
};

exports.getAttendanceStats = async (req, res) => {
  try {
    const snapshot = await db.collection('Events')
      .where('private', '!=', true)
      .orderBy('private')
      .orderBy('start_time', 'desc')
      .limit(50)
      .get();

    const stats = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        attendance: data.attendance || 0,
        start_time: data.start_time?.toDate().toISOString()
      };
    });

    res.json(successResponse(stats));
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json(errorResponse('Failed to fetch attendance stats'));
  }
};

exports.createClosure = async (req, res) => {
  try {
    const { facility_id, reason, start_time, end_time, all_day } = req.body;

    if (!facility_id || !reason) {
      return res.status(400).json(errorResponse('Missing required fields'));
    }

    let startTs, endTs;
    if (all_day) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      startTs = admin.firestore.Timestamp.fromDate(today);
      endTs = admin.firestore.Timestamp.fromDate(new Date(tomorrow - 1));
    } else {
      if (!start_time || !end_time) {
        return res.status(400).json(errorResponse('Missing time fields'));
      }
      startTs = admin.firestore.Timestamp.fromDate(new Date(start_time));
      endTs = admin.firestore.Timestamp.fromDate(new Date(end_time));
    }

    const closureRef = await db.collection('Closure').add({
      facility_id,
      reason,
      all_day: all_day || false,
      start_time: startTs,
      end_time: endTs,
      created_by_uid: req.user.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // Notify users
    const message = all_day
      ? `Facility closed all-day: ${reason}`
      : `Facility closed: ${reason} on ${new Date(start_time).toLocaleString()}`;
    
    await notificationService.sendToAll('closure', message, {
      related_facility_id: facility_id
    });

    res.status(201).json(successResponse(
      { closureId: closureRef.id },
      'Closure created successfully'
    ));
  } catch (error) {
    console.error('Create closure error:', error);
    res.status(500).json(errorResponse('Failed to create closure'));
  }
};

exports.getClosures = async (req, res) => {
  try {
    const { facilityId, month } = req.query;

    if (!facilityId || !month) {
      return res.status(400).json(errorResponse('Missing facilityId or month'));
    }

    const [yearStr, monthStr] = month.split('-');
    const year = parseInt(yearStr, 10);
    const mon = parseInt(monthStr, 10);

    if (isNaN(year) || isNaN(mon) || mon < 1 || mon > 12) {
      return res.status(400).json(errorResponse('Invalid month format. Use YYYY-MM'));
    }

    const monthStart = new Date(Date.UTC(year, mon - 1, 1));
    const monthEnd = new Date(Date.UTC(year, mon, 0, 23, 59, 59, 999));

    const snapshot = await db.collection('Closure')
      .where('facility_id', '==', facilityId)
      .where('start_time', '<', admin.firestore.Timestamp.fromDate(monthEnd))
      .where('end_time', '>', admin.firestore.Timestamp.fromDate(monthStart))
      .get();

    const closures = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        start_time: data.start_time?.toDate().toISOString(),
        end_time: data.end_time?.toDate().toISOString()
      };
    });

    res.json(successResponse(closures));
  } catch (error) {
    console.error('Get closures error:', error);
    res.status(500).json(errorResponse('Failed to fetch closures'));
  }
};