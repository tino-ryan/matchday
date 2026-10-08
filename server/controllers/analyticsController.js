// ============================================
// CONTROLLER - server/controllers/analyticsController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { BOOKING_STATUS } = require('../config/constants');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

exports.getDashboardStats = async (req, res) => {
  try {
    const [usersSnap, facilitiesSnap, bookingsSnap, eventsSnap, reportsSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('Facility').get(),
      db.collection('Booking').where('status', '==', BOOKING_STATUS.APPROVED).get(),
      db.collection('Events').get(),
      db.collection('Report').where('status', '==', 'submitted').get()
    ]);

    const stats = {
      totalUsers: usersSnap.size,
      totalFacilities: facilitiesSnap.size,
      totalBookings: bookingsSnap.size,
      totalEvents: eventsSnap.size,
      pendingReports: reportsSnap.size
    };

    res.json(successResponse(stats));
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json(errorResponse('Failed to fetch dashboard stats'));
  }
};

exports.getBookingStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let query = db.collection('Booking');

    if (startDate && endDate) {
      const start = admin.firestore.Timestamp.fromDate(new Date(startDate));
      const end = admin.firestore.Timestamp.fromDate(new Date(endDate));
      query = query.where('created_at', '>=', start).where('created_at', '<=', end);
    }

    const snapshot = await query.get();
    const statuses = {};
    
    snapshot.docs.forEach(doc => {
      const status = doc.data().status;
      statuses[status] = (statuses[status] || 0) + 1;
    });

    res.json(successResponse({ total: snapshot.size, byStatus: statuses }));
  } catch (error) {
    console.error('Get booking stats error:', error);
    res.status(500).json(errorResponse('Failed to fetch booking stats'));
  }
};

exports.getFacilityUsage = async (req, res) => {
  try {
    const snapshot = await db.collection('Booking')
      .where('status', '==', BOOKING_STATUS.APPROVED)
      .get();

    const usage = {};
    snapshot.docs.forEach(doc => {
      const facilityId = doc.data().facility_id;
      usage[facilityId] = (usage[facilityId] || 0) + 1;
    });

    res.json(successResponse(usage));
  } catch (error) {
    console.error('Get facility usage error:', error);
    res.status(500).json(errorResponse('Failed to fetch facility usage'));
  }
};

exports.getEventAttendance = async (req, res) => {
  try {
    const snapshot = await db.collection('Events')
      .orderBy('start_time', 'desc')
      .limit(20)
      .get();

    const attendance = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        attendance: data.attendance || 0,
        start_time: data.start_time?.toDate().toISOString()
      };
    });

    res.json(successResponse(attendance));
  } catch (error) {
    console.error('Get event attendance error:', error);
    res.status(500).json(errorResponse('Failed to fetch event attendance'));
  }
};

exports.getUserActivity = async (req, res) => {
  try {
    const { uid } = req.query;
    
    if (!uid) {
      return res.status(400).json(errorResponse('Missing uid parameter'));
    }

    const [bookingsSnap, rsvpsSnap, reportsSnap] = await Promise.all([
      db.collection('Booking').where('user_uid', '==', uid).get(),
      db.collection('users').doc(uid).collection('RSVP').get(),
      db.collection('Report').where('user_uid', '==', uid).get()
    ]);

    const activity = {
      totalBookings: bookingsSnap.size,
      totalRSVPs: rsvpsSnap.size,
      totalReports: reportsSnap.size
    };

    res.json(successResponse(activity));
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json(errorResponse('Failed to fetch user activity'));
  }
};