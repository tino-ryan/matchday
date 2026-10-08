// ============================================
// CONTROLLER - server/controllers/notificationController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

exports.getMyNotifications = async (req, res) => {
  try {
    const user_uid = req.user.uid;
    const snapshot = await db
      .collection('users')
      .doc(user_uid)
      .collection('Notification')
      .orderBy('created_at', 'desc')
      .limit(50)
      .get();

    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate().toISOString()
    }));

    res.json(successResponse(notifications));
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json(errorResponse('Failed to fetch notifications'));
  }
};

exports.getUnreadNotifications = async (req, res) => {
  try {
    const user_uid = req.user.uid;
    const snapshot = await db
      .collection('users')
      .doc(user_uid)
      .collection('Notification')
      .where('read', '==', false)
      .orderBy('created_at', 'desc')
      .get();

    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate().toISOString()
    }));

    res.json(successResponse(notifications));
  } catch (error) {
    console.error('Get unread notifications error:', error);
    res.status(500).json(errorResponse('Failed to fetch unread notifications'));
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const user_uid = req.user.uid;

    await db
      .collection('users')
      .doc(user_uid)
      .collection('Notification')
      .doc(id)
      .update({ read: true });

    res.json(successResponse({}, 'Notification marked as read'));
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json(errorResponse('Failed to mark as read'));
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const user_uid = req.user.uid;
    const snapshot = await db
      .collection('users')
      .doc(user_uid)
      .collection('Notification')
      .where('read', '==', false)
      .get();

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.update(doc.ref, { read: true });
    });

    await batch.commit();

    res.json(successResponse({}, 'All notifications marked as read'));
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json(errorResponse('Failed to mark all as read'));
  }
};

exports.broadcastNotification = async (req, res) => {
  try {
    const { title, message, type, target_roles } = req.body;

    if (!title || !message) {
      return res.status(400).json(errorResponse('Missing title or message'));
    }

    const notificationService = require('../services/notificationService');
    
    if (target_roles && target_roles.length > 0) {
      await notificationService.sendToRoles(target_roles, type || 'announcement', message);
    } else {
      await notificationService.sendToAll(type || 'announcement', message);
    }

    res.json(successResponse({}, 'Notification broadcast successfully'));
  } catch (error) {
    console.error('Broadcast notification error:', error);
    res.status(500).json(errorResponse('Failed to broadcast notification'));
  }
};
