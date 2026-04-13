# 🌿 Swachhata — Civic Issue Reporting Platform

A full-stack civic reporting app inspired by Swachhata (Swachh Bharat Mission), built with **React**, **Django REST Framework**, and **Anthropic Claude AI** for intelligent issue classification.

---

## 📁 Project Structure

```
swachhata/
├── backend/                    # Django backend
│   ├── swachhata_project/      # Project settings & URLs
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── users/                  # Custom user auth app
│   │   ├── models.py           # CustomUser model (role, eco_points, etc.)
│   │   ├── views.py            # Register, Login, Profile APIs
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── reports/                # Core reporting app
│   │   ├── models.py           # Report, Comment, StatusUpdate models
│   │   ├── views.py            # CRUD + upvote + stats APIs
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── ai_service/             # AI classification module
│   │   ├── classifier.py       # Anthropic Claude integration + fallback
│   │   ├── views.py
│   │   └── urls.py
│   ├── requirements.txt
│   ├── manage.py
│   └── .env.example
│
└── frontend/                   # React frontend
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js              # Router + auth guards
    │   ├── index.js
    │   ├── index.css           # Global styles + design tokens
    │   ├── context/
    │   │   └── AuthContext.js  # JWT auth state management
    │   ├── services/
    │   │   └── api.js          # Axios + interceptors + API helpers
    │   ├── components/
    │   │   └── Navbar/         # Responsive navbar with user dropdown
    │   └── pages/
    │       ├── HomePage.js     # Landing page with stats
    │       ├── LoginPage.js    # Login + Register
    │       ├── ReportsPage.js  # Filterable reports list
    │       ├── ReportDetailPage.js  # Full report view + comments
    │       ├── SubmitReportPage.js  # Multi-step form + AI + GPS
    │       ├── AdminDashboard.js    # Charts + report management
    │       ├── ProfilePage.js
    │       └── LeaderboardPage.js
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- pip

---

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (admin)
python manage.py createsuperuser

# Load sample data (optional)
python manage.py shell -c "
from users.models import CustomUser
from reports.models import Report

# Create demo citizens
u1 = CustomUser.objects.create_user('citizen1', 'c1@demo.com', 'pass123', role='citizen', first_name='Priya', last_name='Sharma', city='Mumbai', eco_points=150, total_reports=5, resolved_reports=3)
u2 = CustomUser.objects.create_user('admin1', 'admin@demo.com', 'admin123', role='admin', first_name='Admin', last_name='User')

# Sample report
Report.objects.create(reporter=u1, title='Large garbage dump near station', description='Huge pile of garbage near Andheri station west exit. Been there for 3 days.', category='garbage', status='pending', priority='high', latitude=19.1197, longitude=72.8464, address='Andheri West Station, Mumbai', city='Mumbai', ward_number='Ward 91', upvotes=12)
print('Demo data created!')
"

# Start server
python manage.py runserver
```

Backend runs at: **http://localhost:8000**

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🔑 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register new user |
| POST | `/api/auth/login/` | Login, returns JWT tokens |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET/PATCH | `/api/auth/profile/` | View/update profile |
| GET | `/api/auth/leaderboard/` | Top citizens by eco points |
| GET | `/api/auth/users/` | All users (admin only) |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/` | List all reports (filterable) |
| POST | `/api/reports/` | Create new report (multipart) |
| GET | `/api/reports/{id}/` | Get report details |
| PATCH | `/api/reports/{id}/` | Update report (admin) |
| DELETE | `/api/reports/{id}/` | Delete report |
| POST | `/api/reports/{id}/upvote/` | Toggle upvote |
| POST | `/api/reports/{id}/comment/` | Add comment |
| GET | `/api/reports/stats/` | Admin statistics |
| GET | `/api/reports/public-stats/` | Public stats |

### AI Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/classify/` | AI-classify a report |
| GET | `/api/ai/status/` | Check AI service status |

### Query Parameters for `/api/reports/`
- `status` — pending | in_progress | resolved | rejected
- `category` — garbage | pothole | drainage | street_light | etc.
- `priority` — low | medium | high | urgent
- `ward` — ward number string
- `my_reports=true` — only current user's reports
- `search` — full-text search in title/description/address

---

## 🤖 AI Integration

The AI classifier uses **Anthropic Claude** to:
1. **Auto-categorize** — identifies the correct issue type from title + description
2. **Set priority** — determines urgency (low/medium/high/urgent)
3. **Generate summary** — professional description for authorities
4. **Confidence score** — indicates classification reliability

### To enable real AI:
1. Get your API key from [console.anthropic.com](https://console.anthropic.com)
2. Set `ANTHROPIC_API_KEY=sk-ant-...` in `backend/.env`
3. The system auto-falls back to rule-based classification if AI is unavailable

---

## 👤 User Roles

| Role | Capabilities |
|------|-------------|
| **Citizen** | Submit reports, upvote, comment, view all reports, earn eco points |
| **Authority** | All citizen capabilities + update report statuses |
| **Admin** | Full access + admin dashboard + user management |

### Eco Points System
- Submit a report: **+10 points**
- Report gets resolved: **+50 points**
- Points are tracked on the Leaderboard

---

## 🎨 Features

- ✅ JWT Authentication with auto-refresh
- ✅ Multi-step report submission wizard
- ✅ GPS location capture + reverse geocoding
- ✅ Photo upload with preview
- ✅ AI-powered issue classification (Claude)
- ✅ Real-time upvoting & comments
- ✅ Status tracking with history
- ✅ Admin dashboard with charts (Recharts)
- ✅ Leaderboard with Eco Points
- ✅ Advanced filtering & search
- ✅ Responsive design (mobile-friendly)
- ✅ Role-based access control

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS with design tokens |
| Charts | Recharts |
| Maps | Leaflet + Nominatim (free geocoding) |
| Backend | Django 4.2, Django REST Framework |
| Auth | JWT (djangorestframework-simplejwt) |
| AI | Anthropic Claude API |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Images | Pillow + Django media files |

---

## 🔧 Production Checklist

- [ ] Set `DEBUG=False` in settings
- [ ] Change `SECRET_KEY` to a strong random key
- [ ] Configure PostgreSQL database
- [ ] Set up proper `ALLOWED_HOSTS`
- [ ] Configure S3 or similar for media storage
- [ ] Add real `ANTHROPIC_API_KEY`
- [ ] Set up HTTPS/SSL
- [ ] Run `python manage.py collectstatic`
- [ ] Use Gunicorn + Nginx for serving
