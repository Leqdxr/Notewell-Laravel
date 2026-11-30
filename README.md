# NoteWell

A simple notes app. Users register or log in, then create, edit and delete their own notes.

- **Backend:** Laravel (PHP 8.2+) with MariaDB, token authentication via Laravel Sanctum
- **Frontend:** React + Vite, styled with Tailwind CSS v4

```
NoteWell/
├── backend/    Laravel API (served under /api)
├── frontend/   React app
├── .gitignore
└── README.md
```

## Requirements

- PHP 8.2 or newer, with the `pdo_mysql` extension
- Composer
- MariaDB
- Node.js and npm

## Backend setup

1. Create a MariaDB database and a user with full privileges on it, either in cPanel (**MySQL Databases**) or locally:

   ```sql
   CREATE DATABASE your_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'your_user'@'localhost' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON your_database.* TO 'your_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

2. Fill in `backend/.env`. If the file is missing, copy `backend/.env.example` to `backend/.env` first. The variables are:

   | Variable        | Description                                    |
   | --------------- | ---------------------------------------------- |
   | `APP_NAME`      | Application name                               |
   | `APP_ENV`       | `local` for development, `production` on the server |
   | `APP_KEY`       | Set by `php artisan key:generate` (step 4)     |
   | `APP_DEBUG`     | `true` for development, `false` on the server  |
   | `APP_URL`       | URL the backend is served from                 |
   | `DB_CONNECTION` | `mariadb`                                      |
   | `DB_HOST`       | Database host                                  |
   | `DB_PORT`       | `3306`                                         |
   | `DB_DATABASE`   | Database name from step 1                      |
   | `DB_USERNAME`   | Database user from step 1                      |
   | `DB_PASSWORD`   | Database password from step 1                  |

3. Install dependencies:

   ```bash
   cd backend
   composer install
   ```

4. Generate the application key:

   ```bash
   php artisan key:generate
   ```

5. Create the tables:

   ```bash
   php artisan migrate
   ```

6. Start the development server (http://localhost:8000):

   ```bash
   php artisan serve
   ```

### API endpoints

All endpoints are prefixed with `/api`. Protected endpoints need an `Authorization: Bearer <token>` header.

| Method | Path              | Auth | Description                       |
| ------ | ----------------- | ---- | --------------------------------- |
| POST   | `/auth/register`  | No   | Create an account, returns a token |
| POST   | `/auth/login`     | No   | Log in, returns a token           |
| POST   | `/auth/logout`    | Yes  | Revoke the current token          |
| GET    | `/notes`          | Yes  | List your notes                   |
| POST   | `/notes`          | Yes  | Create a note                     |
| PUT    | `/notes/{id}`     | Yes  | Update one of your notes          |
| DELETE | `/notes/{id}`     | Yes  | Delete one of your notes          |

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at http://localhost:5173. During development, Vite proxies `/api` requests to the Laravel server at http://localhost:8000, so start the backend first.

## Deployment to cPanel

### Backend

1. Upload the `backend/` folder to your hosting account (outside `public_html` is recommended).
2. Create a subdomain for the API and set its **document root** to `backend/public`.
3. Create the MariaDB database and user in cPanel and fill in `backend/.env` with production values (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` set to the API subdomain URL).
4. In the cPanel terminal (or over SSH), run from the `backend/` folder:

   ```bash
   composer install --no-dev
   php artisan key:generate
   php artisan migrate --force
   php artisan config:cache
   ```

   Run `php artisan config:cache` again whenever you change `.env`.

5. Make sure the frontend's URL is listed in `allowed_origins` in `backend/config/cors.php`.

### Frontend

1. Build the frontend with `VITE_API_URL` set to the API subdomain URL (no trailing slash and no `/api`):

   ```bash
   cd frontend
   npm install
   VITE_API_URL=https://your-api-subdomain.example.com npm run build
   ```

2. Upload the contents of `frontend/dist/` to the frontend subdomain's document root folder.
