# IED Student Information Management

A comprehensive Student Information System (SIS) built with Django REST Framework and React (Vite).

## 🚀 Features
- **Institutional Dashboard**: Global and Program-wise academic metrics.
- **Batch Management**: Organized by academic program with bulk actions.
- **Student Profiles**: Detailed enrollment and course tracking.
- **Role-Based Access**: Specialized roles for Admins, Program Managers, and Viewers.
- **Security**: Mandatory password change on first login and admin-driven resets.

---

## 🛠️ Deployment on Ubuntu VM with PostgreSQL

### 1. System Preparation
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install python3-pip python3-venv libpq-dev postgresql postgresql-contrib nginx curl -y
```

### 2. Database Setup (PostgreSQL)
```bash
sudo -u postgres psql
```
Inside the psql shell:
```sql
CREATE DATABASE ied_sim;
CREATE USER ied_admin WITH PASSWORD 'your_secure_password';
ALTER ROLE ied_admin SET client_encoding TO 'utf8';
ALTER ROLE ied_admin SET default_transaction_isolation TO 'read committed';
ALTER ROLE ied_admin SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE ied_sim TO ied_admin;
\q
```

### 3. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:
```env
SECRET_KEY=your_production_secret_key
DEBUG=False
ALLOWED_HOSTS=your_vm_ip,your_domain.com
DATABASE_URL=postgres://ied_admin:your_secure_password@localhost:5432/ied_sim
```

Run migrations and collect static files:
```bash
python manage.py migrate
python manage.py collectstatic
python manage.py createsuperuser
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install
# Update .env or api service to point to your backend URL if necessary
npm run build
```

### 5. Running with Gunicorn (Example)
```bash
cd ../backend
gunicorn --bind 0.0.0.0:8000 core.wsgi:application
```

---

## 💻 Local Development

### Backend
1. `cd backend`
2. `python -m venv venv`
3. `source venv/Scripts/activate` (Windows)
4. `pip install -r requirements.txt`
5. `python manage.py migrate`
6. `python manage.py runserver`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

---

## 📄 License
Internal use for IED Student Information Management.
