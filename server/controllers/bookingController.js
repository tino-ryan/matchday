// ============================================
// CONTROLLER - server/controllers/bookingController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { BOOKING_STATUS } = require('../config/constants');
const { successResponse, errorResponse } = require('../utils/responseFormatter');
const notificationService = require('../services/notificationService');

exports.createBooking = async (req, res) => {
  try {
    const { user_uid, facility_id, group_size, start_time, end_time } = req.body;

    // Parse dates
    const start = new Date(start_time);
    const end = new Date(end_time);

    // Get facility capacity
    const facilityDoc = await db.collection('Facility').doc(facility_id).get();
    if (!facilityDoc.exists) {
      return res.status(404).json(errorResponse('Facility not found'));
    }

    const facility = facilityDoc.data();
    if (!facility.is_available) {
      return res.status(400).json(errorResponse('Facility is not available'));
    }

    const capacity = facility.capacity;

    if (group_size > capacity) {
      return res.status(400).json(errorResponse(`Group size exceeds capacity (${capacity})`));
    }

    // Check for overlapping approved bookings
    const overlappingSnap = await db.collection('Booking')
      .where('facility_id', '==', facility_id)
      .where('status', '==', BOOKING_STATUS.APPROVED)
      .where('start_time', '<', admin.firestore.Timestamp.fromDate(end))
      .where('end_time', '>', admin.firestore.Timestamp.fromDate(start))
      .get();

    const totalBooked = overlappingSnap.docs.reduce((sum, doc) => {
      return sum + (doc.data().group_size || 1);
    }, 0);

    if (totalBooked + group_size > capacity) {
      return res.status(409).json(errorResponse('Insufficient capacity for selected time'));
    }

    // Create booking
    const bookingRef = await db.collection('Booking').add({
      user_uid,
      facility_id,
      group_size,
      start_time: admin.firestore.Timestamp.fromDate(start),
      end_time: admin.firestore.Timestamp.fromDate(end),
      status: BOOKING_STATUS.PENDING,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json(successResponse(
      { bookingId: bookingRef.id },
      'Booking request submitted successfully'
    ));
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json(errorResponse('Failed to create booking'));
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const { status, facility_id, date } = req.query;
    let query = db.collection('Booking');

    if (status) query = query.where('status', '==', status);
    if (facility_id) query = query.where('facility_id', '==', facility_id);

    const snapshot = await query.orderBy('start_time', 'desc').get();
    const bookings = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        start_time: data.start_time?.toDate().toISOString(),
        end_time: data.end_time?.toDate().toISOString(),
        created_at: data.created_at?.toDate().toISOString()
      };
    });

    res.json(successResponse(bookings));
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json(errorResponse('Failed to fetch bookings'));
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const user_uid = req.user.uid;
    const { status } = req.query;

    let query = db.collection('Booking').where('user_uid', '==', user_uid);
    
    if (status) query = query.where('status', '==', status);

    const snapshot = await query.orderBy('start_time', 'desc').get();
    const bookings = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        start_time: data.start_time?.toDate().toISOString(),
        end_time: data.end_time?.toDate().toISOString(),
        created_at: data.created_at?.toDate().toISOString()
      };
    });

    res.json(successResponse(bookings));
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json(errorResponse('Failed to fetch bookings'));
  }
};

exports.getPendingBookings = async (req, res) => {
  try {
    const snapshot = await db.collection('Booking')
      .where('status', '==', BOOKING_STATUS.PENDING)
      .orderBy('created_at', 'asc')
      .get();

    const bookings = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        start_time: data.start_time?.toDate().toISOString(),
        end_time: data.end_time?.toDate().toISOString(),
        created_at: data.created_at?.toDate().toISOString()
      };
    });

    res.json(successResponse(bookings));
  } catch (error) {
    console.error('Get pending bookings error:', error);
    res.status(500).json(errorResponse('Failed to fetch pending bookings'));
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(BOOKING_STATUS).includes(status)) {
      return res.status(400).json(errorResponse('Invalid status'));
    }

    const bookingRef = db.collection('Booking').doc(id);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) {
      return res.status(404).json(errorResponse('Booking not found'));
    }

    const bookingData = bookingDoc.data();
    const userId = bookingData.user_uid;

    await bookingRef.update({
      status,
      approved_by_uid: req.user.uid,
      approved_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // Send notification to user
    const message = `Your booking has been ${status}.`;
    await notificationService.sendToUser(userId, 'booking_status', message, {
      related_booking_id: id
    });

    res.json(successResponse({ id, status }, 'Booking status updated'));
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json(errorResponse('Failed to update booking status'));
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const bookingRef = db.collection('Booking').doc(id);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) {
      return res.status(404).json(errorResponse('Booking not found'));
    }

    const bookingData = bookingDoc.data();

    // Only allow user to cancel their own booking
    if (bookingData.user_uid !== req.user.uid) {
      return res.status(403).json(errorResponse('Not authorized to cancel this booking'));
    }

    await bookingRef.update({
      status: BOOKING_STATUS.CANCELLED,
      cancellation_reason: 'Cancelled by user'
    });

    res.json(successResponse({ id }, 'Booking cancelled successfully'));
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json(errorResponse('Failed to cancel booking'));
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const { facilityId, date } = req.query;
    
    if (!facilityId || !date) {
      return res.status(400).json(errorResponse('Missing facilityId or date'));
    }

    // Get facility
    const facilityDoc = await db.collection('Facility').doc(facilityId).get();
    if (!facilityDoc.exists) {
      return res.status(404).json(errorResponse('Facility not found'));
    }

    const capacity = facilityDoc.data().capacity;
    const dateObj = new Date(date);

    const dayStart = new Date(dateObj);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dateObj);
    dayEnd.setHours(23, 59, 59, 999);

    // Fetch bookings, events, and closures
    const [bookingsSnap, eventsSnap, closuresSnap] = await Promise.all([
      db.collection('Booking')
        .where('facility_id', '==', facilityId)
        .where('status', '==', BOOKING_STATUS.APPROVED)
        .where('start_time', '<', admin.firestore.Timestamp.fromDate(dayEnd))
        .where('end_time', '>', admin.firestore.Timestamp.fromDate(dayStart))
        .get(),
      db.collection('Events')
        .where('facility_id', '==', facilityId)
        .where('start_time', '<', admin.firestore.Timestamp.fromDate(dayEnd))
        .where('end_time', '>', admin.firestore.Timestamp.fromDate(dayStart))
        .get(),
      db.collection('Closure')
        .where('facility_id', '==', facilityId)
        .where('start_time', '<', admin.firestore.Timestamp.fromDate(dayEnd))
        .where('end_time', '>', admin.firestore.Timestamp.fromDate(dayStart))
        .get()
    ]);

    const slots = [];
    for (let hour = 5; hour < 20; hour++) {
      const slotStart = new Date(date);
      slotStart.setHours(hour, 0, 0, 0);
      const slotEnd = new Date(date);
      slotEnd.setHours(hour + 1, 0, 0, 0);

      // Check for events
      const event = eventsSnap.docs.find(doc => {
        const st = doc.data().start_time.toDate();
        const en = doc.data().end_time.toDate();
        return st < slotEnd && en > slotStart;
      });

      if (event) {
        slots.push({
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
          isEvent: true,
          title: event.data().title
        });
        continue;
      }

      // Check for closures
      const closure = closuresSnap.docs.find(doc => {
        const st = doc.data().start_time.toDate();
        const en = doc.data().end_time.toDate();
        return st < slotEnd && en > slotStart;
      });

      if (closure) {
        slots.push({
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
          isEvent: true,
          title: closure.data().reason || 'Closed'
        });
        continue;
      }

      // Calculate remaining capacity
      const used = bookingsSnap.docs
        .filter(doc => {
          const st = doc.data().start_time.toDate();
          const en = doc.data().end_time.toDate();
          return st < slotEnd && en > slotStart;
        })
        .reduce((sum, doc) => sum + (doc.data().group_size || 1), 0);

      const remaining = capacity - used;
      if (remaining > 0) {
        slots.push({
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
          remainingCapacity: remaining,
          isEvent: false
        });
      }
    }

    res.json(successResponse(slots));
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json(errorResponse('Failed to fetch availability'));
  }
};
