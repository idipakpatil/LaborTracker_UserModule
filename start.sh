#!/bin/bash

echo ""
echo "========================================"
echo "  LaborTrack - Worker Attendance System"
echo "========================================"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: Node.js/npm is not installed"
    echo "Please download and install Node.js from https://nodejs.org/"
    exit 1
fi

# Install backend dependencies if node_modules doesn't exist
if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
fi

# Install frontend dependencies if node_modules doesn't exist
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

echo ""
echo "Please ensure MongoDB is running!"
echo "1. Download MongoDB Community from: https://www.mongodb.com/try/download/community"
echo "2. Install it and ensure MongoDB service is running"
echo "3. Or use MongoDB Atlas: https://www.mongodb.com/cloud/atlas"
echo ""

# Start backend server
echo "Starting backend server (Port 5000)..."
cd backend
npm start &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend server
echo "Starting frontend server (Port 3000)..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "Servers are running..."
echo "Backend:  http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID

# Cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
