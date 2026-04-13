#!/bin/bash
# ============================================
# Swachhata — Start Both Servers
# ============================================

echo "🌿 Starting Swachhata Platform..."

# Start backend in background
echo "🐍 Starting Django backend..."
cd backend
source venv/bin/activate 2>/dev/null || python3 -m venv venv && source venv/bin/activate
python manage.py runserver 8000 &
BACKEND_PID=$!
cd ..

# Wait a moment
sleep 2

# Start frontend
echo "⚛️  Starting React frontend..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Both servers started!"
echo "📌 Backend:  http://localhost:8000"
echo "📌 Frontend: http://localhost:3000"
echo "📌 Admin:    http://localhost:8000/admin"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait and cleanup
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Servers stopped.'" EXIT
wait
