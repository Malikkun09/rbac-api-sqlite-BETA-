# RBAC API with SQLite

REST API dengan Role-Based Access Control (RBAC) menggunakan SQLite dan JWT autentikasi.

## Apa itu RBAC?

RBAC (Role-Based Access Control) adalah metode mengatur akses berdasarkan peran pengguna:
- **Admin**: Akses penuh - bisa lihat dan hapus user lain
- **User**: Akses terbatas - hanya bisa akses endpoint publik dan profile sendiri

## Tech Stack
- Node.js
- Express.js
- SQLite3 (database file-based)
- bcryptjs (password hashing)
- jsonwebtoken (JWT)
- cors
- dotenv

## Install
```bash
npm install
```

## Setup Environment
1. Copy `.env.example` ke `.env`
2. Edit `JWT_SECRET` jika diperlukan

## Run Server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server berjalan di `http://localhost:3000`

## Database
- File: `database.sqlite` (auto-created)
- Tabel: `users` (id, username, password, role, created_at)

## Default Admin Account
Setelah server dijalankan, admin account akan otomatis dibuat:
- **Username**: `admin`
- **Password**: `admin123`

## Endpoints

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register user baru | Public |
| POST | `/auth/login` | Login, returns JWT | Public |
| GET | `/auth/me` | Get current user | Any authenticated |
| GET | `/users` | Get all users | Admin only |
| DELETE | `/users/:id` | Delete user | Admin only |

## Contoh curl

### Register user baru
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","password":"password123"}'
```

### Login sebagai admin
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Response login:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": { "id": 1, "username": "admin", "role": "admin" }
}
```

### Get current user (pakai token)
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get all users (Admin only)
```bash
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN_HERE"
```

### Delete user (Admin only)
```bash
curl -X DELETE http://localhost:3000/users/2 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN_HERE"
```

## Authorization Header
Semua endpoint protected memerlukan header:
```
Authorization: Bearer <your-jwt-token>
```

## Error Response
```json
{ "error": "Error message here" }
```

Status codes:
- 400: Bad Request (input invalid)
- 401: Unauthorized (token tidak ada/invalid)
- 403: Forbidden (role tidak sesuai)
- 404: Not Found
- 500: Internal Server Error
