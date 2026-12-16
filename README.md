# THE REFINERY — Luxury 3D Barbershop Platform

A full-stack luxury 3D barbershop web application featuring interactive **Three.js / React Three Fiber** 3D scenes, **GSAP ScrollTrigger** choreography, **Tailwind CSS** editorial UI, a **Laravel 13 REST API** with **Sanctum** authentication, and a **MySQL / MariaDB** database.

---

## Project Structure

```text
salon_project/
├── frontend/               # React 19 + Vite + Tailwind CSS + Three.js / R3F + GSAP
├── backend/                # Laravel 13 + Sanctum + MySQL/MariaDB REST API
└── README.md               # Setup, run, and deployment guide
```

---

## Prerequisites (Windows 11)

- **Node.js (LTS)** (`v24.x`) & **npm**
- **PHP** (`8.2+`, verified `8.5.13`) with `pdo_mysql`, `mbstring`, `openssl`, `curl`, `fileinfo`, `zip`
- **Composer** (`2.x`)
- **MySQL 8.0 or MariaDB** (XAMPP MySQL or Windows `MySQL80` service)
- **Git**

---

## 1. Database Setup

1. Ensure MySQL / MariaDB is running (e.g., XAMPP Control Panel -> **Start MySQL**, or `Start-Service MySQL80` in Administrator PowerShell).
2. Create the database:

```sql
CREATE DATABASE IF NOT EXISTS the_refinery_salon
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

---

## 2. Backend Setup (`backend/`)

Open a PowerShell terminal in `backend/`:

```powershell
cd c:\Users\anand\salon_project\backend
composer install
```

Configure `backend/.env`:

```env
APP_NAME="THE REFINERY"
APP_URL=http://127.0.0.1:8001
FRONTEND_URL=http://localhost:5173

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=the_refinery_salon
DB_USERNAME=root
DB_PASSWORD=
```

Run migrations, seed sample data, and start Laravel:

```powershell
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8001
```

Laravel API runs at: **http://127.0.0.1:8001**

---

## 3. Frontend Setup (`frontend/`)

Open a second PowerShell terminal in `frontend/`:

```powershell
cd c:\Users\anand\salon_project\frontend
npm install
npm run dev
```

Ensure `frontend/.env` contains:

```env
VITE_API_BASE_URL=http://127.0.0.1:8001/api
```

Frontend runs at: **http://localhost:5173**

---

## 4. Admin Dashboard Access

- URL: **http://localhost:5173/admin**
- Email: `admin@therefinery.com`
- Password: `RefineryAdmin@2026`

> **Security Note:** Change the default admin password immediately before deploying to production.

---

## 5. Customizing the Brand Name

Open `frontend/src/config/brand.js` and edit the `BRAND` object (`name`, `tagline`, `address`, `phone`, `email`, `hours`, `socials`). Every section, navbar, preloader, and footer reads from this single file.

---

## 6. Stopping & Restarting Servers

- To stop either server, press `Ctrl + C` in its PowerShell terminal.
- To restart:
  - Backend: `cd backend; php artisan serve --host=127.0.0.1 --port=8001`
  - Frontend: `cd frontend; npm run dev`

---

## 7. Production Build & Deployment

1. Build the frontend bundle:
   ```powershell
   cd frontend
   npm run build
   ```
   This outputs optimized static assets to `frontend/dist/`.
2. Set `APP_ENV=production`, `APP_DEBUG=false`, and update `VITE_API_BASE_URL` and `config/cors.php` `allowed_origins` to your production domain.
3. Cache Laravel config & routes on your server:
   ```powershell
   php artisan config:cache
   php artisan route:cache
   ```
