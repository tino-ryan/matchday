// ============================================
// SERVICE - server/services/notificationService.js
// ============================================
const { db, admin } = require('../config/firebase');
const { NOTIFICATION_TYPES } = require('../config/constants');

class NotificationService {
  static async sendToUser(userId, type, message, relatedData = {}) {
    try {
      const notifRef = db
        .collection('users')
        .doc(userId)
        .collection('Notification')
        .doc();

      await notifRef.set({
        user_uid: userId,
        type,
        message,
        ...relatedData,
        read: false,
        created_at: admin.firestore.FieldValue.serverTimestamp()
      });

      return { success: true, notificationId: notifRef.id };
    } catch (error) {
      console.error('Failed to send notification:', error);
      throw error;
    }
  }

  static async sendToAll(type, message, relatedData = {}) {
    try {
      const usersSnap = await db.collection('users').get();
      const batch = db.batch();

      usersSnap.docs.forEach(userDoc => {
        const notifRef = db
          .collection('users')
          .doc(userDoc.id)
          .collection('Notification')
          .doc();

        batch.set(notifRef, {
          user_uid: userDoc.id,
          type,
          message,
          ...relatedData,
          read: false,
          created_at: admin.firestore.FieldValue.serverTimestamp()
        });
      });

      await batch.commit();
      return { success: true, count: usersSnap.size };
    } catch (error) {
      console.error('Failed to broadcast notification:', error);
      throw error;
    }
  }

  static async sendToRoles(roles, type, message, relatedData = {}) {
    try {
      const usersSnap = await db.collection('users')
        .where('role', 'in', roles)
        .get();

      const batch = db.batch();

      usersSnap.docs.forEach(userDoc => {
        const notifRef = db
          .collection('users')
          .doc(userDoc.id)
          .collection('Notification')
          .doc();

        batch.set(notifRef, {
          user_uid: userDoc.id,
          type,
          message,
          ...relatedData,
          read: false,
          created_at: admin.firestore.FieldValue.serverTimestamp()
        });
      });

      await batch.commit();
      return { success: true, count: usersSnap.size };
    } catch (error) {
      console.error('Failed to send notification to roles:', error);
      throw error;
    }
  }
}

module.exports = NotificationService;