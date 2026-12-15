# Patient Admission Management App

Web app for hospital staff to manage admitted patients.
Built for the DScribe (Unriddle Technologies) Software Engineer Intern – Round 1 task.

**Live link:** https://patient-admission-app-1.onrender.com  
**Backend API:** https://patient-admission-app-f1o5.onrender.com

## Tech stack
| Layer | Tech |
|---|---|
| Frontend | React.js (Vite), plain CSS (responsive) |
| Backend | Python, Django (JSON API), PyMySQL driver |
| Database | MySQL (TiDB Cloud in production) |

## Features
- Add, edit, delete (with confirmation) patients
- View all patients; mark a patient as Discharged
- Filter by Ward, Department, Doctor (plus Status); search by name
- Validation in both frontend and backend; backend returns clear JSON errors
- Responsive: table on desktop/tablet, cards on mobile

## Validation rules
- Name: required, letters only (spaces between words allowed)
- Age: required, whole number 0–120
- Gender, Ward, Department, Doctor: required, must be from the list
- Admission date: required, cannot be in the future
- Invalid data returns HTTP 400 with `{ "error": "...", "errors": { "field": "message" } }`

## Run locally

### Prerequisites
Python 3.10+, Node 18+ (for the React build tooling only), MySQL 8 running locally.

### 1. Database
Create an empty database (Django creates the tables via migrations):
```sql
CREATE DATABASE patient_admission CHARACTER SET utf8mb4;
```

The live app uses TiDB Cloud. To connect to it, set your TiDB connection details in the environment variables along with `DB_SSL=true`.

### 2. Backend
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate    |  Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # Windows: copy .env.example .env
# edit .env: set DB_PASSWORD and a SECRET_KEY
python manage.py migrate    # creates the patients table
python manage.py runserver  # runs on http://localhost:8000
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm run dev                 # opens http://localhost:5173
```

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/options` | Dropdown values |
| GET | `/api/patients?search=&ward=&department=&doctor=&status=` | List / filter / search |
| POST | `/api/patients` | Add patient |
| PUT | `/api/patients/<id>` | Edit patient |
| PATCH | `/api/patients/<id>/discharge` | Mark as Discharged |
| DELETE | `/api/patients/<id>` | Delete patient |

## Deployment

**Database:** TiDB Cloud (MySQL-compatible, free tier)

**Backend (Render Web Service)**
- URL: https://patient-admission-app-f1o5.onrender.com
- Root directory: `backend`
- Build command: `pip install -r requirements.txt && python manage.py migrate`
- Start command: `gunicorn config.wsgi`
- Environment variables:
  - `DB_SSL=true`
  - `ALLOWED_HOSTS=.onrender.com`
  - `CORS_ORIGINS=https://patient-admission-app-1.onrender.com`
  - Database credentials and secret key (set in Render only)

**Frontend (Render Static Site)**
- URL: https://patient-admission-app-1.onrender.com
- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_URL=https://patient-admission-app-f1o5.onrender.com`
  
No secrets are committed; `.env` is git-ignored.

## Screenshots

### List view
![List view](docs/screenshots/list.png)

### Edit form
![Edit form](docs/screenshots/edit.png)

### Form validation
![Form validation](docs/screenshots/validation.png)

### Delete
![Delete](docs/screenshots/delete.png)

### Tablet view
![Tablet view](docs/screenshots/tablet.png)

### Mobile view
![Mobile view](docs/screenshots/mobile.png)
