const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

// Set custom claims for user roles
exports.setUserRole = functions.https.onCall(async (data, context) => {
  // Check if request is made by an admin
  if (!context.auth || !context.auth.token.role === 'ADMIN') {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only admins can set user roles'
    );
  }

  const { uid, role } = data;
  
  try {
    await admin.auth().setCustomUserClaims(uid, { role });
    return { message: `Role ${role} set for user ${uid}` };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// Trigger when a new user signs up
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
  // Set default role as USER
  await admin.auth().setCustomUserClaims(user.uid, { role: 'USER' });
  
  // Create user document in Firestore
  await admin.firestore().collection('users').doc(user.uid).set({
    email: user.email,
    role: 'USER',
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  
  return null;
});

// Example: Update booking status
exports.updateBookingStatus = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { bookingId, status } = data;
  const userRole = context.auth.token.role;

  // Only admin can update to CONFIRMED, ASSIGNED, or CLOSED
  const adminOnlyStatuses = ['CONFIRMED', 'ASSIGNED', 'CLOSED'];
  if (adminOnlyStatuses.includes(status) && userRole !== 'ADMIN') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can update to this status');
  }

  // Staff can only update to IN_PROGRESS or COMPLETED
  const staffAllowedStatuses = ['IN_PROGRESS', 'COMPLETED'];
  if (userRole === 'STAFF' && !staffAllowedStatuses.includes(status)) {
    throw new functions.https.HttpsError('permission-denied', 'Staff can only update to IN_PROGRESS or COMPLETED');
  }

  try {
    await admin.firestore().collection('bookings').doc(bookingId).update({
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    return { message: 'Booking status updated successfully' };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});
