#!/bin/bash
# ============================================
# Swachhata Backend Setup Script
# ============================================

echo "🌿 Setting up Swachhata Backend..."

# Check Python
if ! command -v python3 &>/dev/null; then
    echo "❌ Python3 not found. Please install Python 3.9+"
    exit 1
fi

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv venv
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt

# Copy env file
if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚙️  Created .env file — please add your ANTHROPIC_API_KEY"
fi

# Run migrations
echo "🗄️  Running database migrations..."
python manage.py makemigrations users
python manage.py makemigrations reports
python manage.py makemigrations ai_service
python manage.py migrate

# Create superuser
echo ""
echo "👤 Creating admin user..."
python manage.py shell -c "
from users.models import CustomUser
if not CustomUser.objects.filter(username='admin').exists():
    CustomUser.objects.create_superuser('admin', 'admin@swachhata.com', 'admin123', role='admin', first_name='Admin', last_name='User')
    print('✅ Admin user created: admin / admin123')
else:
    print('ℹ️  Admin user already exists')
"

# Create demo citizen
python manage.py shell -c "
from users.models import CustomUser
if not CustomUser.objects.filter(username='citizen1').exists():
    CustomUser.objects.create_user('citizen1', 'citizen@demo.com', 'pass123', role='citizen', first_name='Priya', last_name='Sharma', city='Mumbai', eco_points=250, total_reports=8, resolved_reports=5)
    print('✅ Demo citizen created: citizen1 / pass123')
else:
    print('ℹ️  Demo citizen already exists')
"

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "🚀 Start the server with:"
echo "   source venv/bin/activate"
echo "   python manage.py runserver"
echo ""
echo "📌 API running at: http://localhost:8000"
echo "📌 Django Admin: http://localhost:8000/admin"
