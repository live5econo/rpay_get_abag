#!/bin/bash

echo "Starting Firebase Emulators..."

# Start Firebase emulators in the background
cd /app && firebase emulators:start --only auth,firestore,functions --project servieatdoor &

echo "Firebase emulators starting..."
echo "Auth Emulator: http://localhost:9099"
echo "Firestore Emulator: http://localhost:8080"
echo "Functions Emulator: http://localhost:5001"
echo "Emulator UI: http://localhost:4000"
