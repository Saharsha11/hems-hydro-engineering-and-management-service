# HEMS Hydro Engineering

Monorepo layout:

- `backend/` — Django 6.1.4 backend (`config` project, venv at `backend/.venv`)
- `frontend/` — Next.js main site (`http://localhost:3000`)
- `adminpanel/` — Next.js admin subdomain app (`http://admin.localhost:3001` in dev, `admin.<your-domain>` in production)

## Local Development

### Backend (Django)
```powershell
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver
```

### Frontend (Next.js)
```powershell
cd frontend
npm run dev
```
Runs at `http://localhost:3000`.

### Admin Panel Subdomain (Next.js)
```powershell
cd adminpanel
npm run dev
```
Runs at `http://admin.localhost:3001` (or `http://localhost:3001`).

> Modern browsers automatically resolve `*.localhost` to `127.0.0.1`. In production, route your main domain to `frontend/` and `admin.<your-domain>` to `adminpanel/` via your reverse proxy (e.g., Nginx) or hosting platform (e.g., two Vercel projects pointing to the respective subdirectories).
