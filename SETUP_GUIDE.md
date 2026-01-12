# ServieAtDoor - Setup & Testing Guide

## Quick Start

### 1. Start Firebase Emulators
```bash
# Make sure Java is in PATH
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-arm64
export PATH=$JAVA_HOME/bin:$PATH

# Start emulators
cd /app
firebase emulators:start --only auth,firestore
```

### 2. Access the Application
- Frontend: http://localhost:3000
- Firebase Auth Emulator: http://localhost:9099
- Firestore Emulator: http://localhost:8080
- Emulator UI: http://localhost:4000

## Creating Test Accounts

### Method 1: Via Register Page
1. Go to http://localhost:3000/register
2. Fill in the form and create an account
3. This will create a USER role by default

### Method 2: Via Firebase Emulator UI
1. Go to http://localhost:4000
2. Navigate to Authentication
3. Add users manually

## Setting Admin Role

To set a user as ADMIN, you need to use Firebase Admin SDK. Here's a helper script:

```javascript
// setAdminRole.js
const admin = require('firebase-admin');

// Initialize with emulator
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';

admin.initializeApp({ projectId: 'servieatdoor' });

async function setAdminRole(email) {
  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { role: 'ADMIN' });
  console.log(`Admin role set for ${email}`);
}

// Usage: node setAdminRole.js admin@example.com
setAdminRole(process.argv[2]);
```

## Testing Flow

### 1. Test User Registration & Login
```bash
# Register a new user
1. Go to /register
2. Create account with: test@example.com / password123
3. Should redirect to user portal
```

### 2. Test Admin Panel (After setting admin role)
```bash
1. Login with admin credentials
2. Access /admin
3. Test:
   - Add cities
   - Add areas for cities
   - Add service categories
   - Add services
   - View bookings
```

### 3. Test User Booking Flow
```bash
1. Login as USER
2. Select city on homepage
3. Browse services
4. Create a booking
5. View bookings in My Bookings
```

### 4. Test Staff Portal (After creating staff account)
```bash
1. Login as STAFF
2. View assigned jobs
3. Update job status
```

## Database Collections Structure

### cities
```javascript
{
  name: "Mumbai",
  isActive: true,
  createdAt: "2024-01-12T..."
}
```

### areas
```javascript
{
  name: "Andheri West",
  cityId: "<city-id>",
  pincode: "400053",
  isActive: true,
  createdAt: "2024-01-12T..."
}
```

### categories
```javascript
{
  name: "Plumbing",
  description: "All plumbing services",
  isActive: true,
  createdAt: "2024-01-12T..."
}
```

### services
```javascript
{
  name: "Pipe Repair",
  description: "Fix leaking pipes",
  categoryId: "<category-id>",
  basePrice: 500,
  duration: 60,
  isActive: true,
  createdAt: "2024-01-12T..."
}
```

### bookings
```javascript
{
  userId: "<user-id>",
  userEmail: "user@example.com",
  serviceId: "<service-id>",
  serviceName: "Pipe Repair",
  cityId: "<city-id>",
  areaId: "<area-id>",
  address: "Complete address",
  scheduledDate: "2024-01-15",
  scheduledTime: "14:00",
  notes: "Optional notes",
  status: "REQUESTED",
  price: 500,
  staffId: null,  // Assigned later by admin
  createdAt: "2024-01-12T...",
  updatedAt: "2024-01-12T..."
}
```

## Status Flow

```
REQUESTED → CONFIRMED → ASSIGNED → IN_PROGRESS → COMPLETED → CLOSED
```

- **REQUESTED**: Initial booking request by user
- **CONFIRMED**: Admin confirms the booking
- **ASSIGNED**: Admin assigns staff to the booking
- **IN_PROGRESS**: Staff starts the job
- **COMPLETED**: Staff completes the job
- **CLOSED**: Admin closes the booking (final state)

## Troubleshooting

### Emulators not starting
```bash
# Check if Java is installed
java -version

# Check if ports are available
lsof -i :9099
lsof -i :8080

# Kill existing emulator processes
pkill -f "firebase emulators"
```

### Frontend not loading
```bash
# Check supervisor status
sudo supervisorctl status frontend

# Restart frontend
sudo supervisorctl restart frontend

# Check logs
tail -f /var/log/supervisor/frontend.err.log
```

### Authentication not working
```bash
# Verify emulators are running
curl http://localhost:9099

# Check Firebase config in /app/frontend/src/config/firebase.js
# Ensure emulator connection is set for localhost
```

## Production Deployment

### 1. Update Firebase Config
Remove emulator connections from `/app/frontend/src/config/firebase.js`:

```javascript
// Remove or comment out these lines:
// connectAuthEmulator(auth, 'http://localhost:9099');
// connectFirestoreEmulator(db, 'localhost', 8080);
```

### 2. Deploy Firestore Rules & Indexes
```bash
firebase deploy --only firestore
```

### 3. Deploy Cloud Functions
```bash
cd /app/functions
npm install
cd /app
firebase deploy --only functions
```

### 4. Build & Deploy Frontend
```bash
cd /app/frontend
yarn build
firebase deploy --only hosting
```

## Support Contacts

For issues or questions:
- Email: support@servieatdoor.com
- Documentation: /app/README.md
