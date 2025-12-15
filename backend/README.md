# Neural OS Auth Backend

Simple Node.js/Express authentication server for Neural OS with email verification.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Create `.env` file
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
JWT_SECRET=your-secret-key-minimum-32-characters-long
PORT=5000
```

### Gmail Setup
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an [App Password](https://myaccount.google.com/apppasswords)
3. Use the generated password (16 characters) as `EMAIL_PASS`

### 3. Run Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server will run on `http://localhost:5000`

### Dev-only shortcut login

For local testing without email:
- Ensure `NODE_ENV=development`
- Set `DEV_SEED_SECRET` in `.env` (any strong string)
- POST to `/api/auth/dev-login` with optional body:
  ```json
  {
    "email": "dev@neuralos.local",
    "name": "Dev User",
    "password": "DevPass123!",
    "key": "<DEV_SEED_SECRET>"
  }
  ```
- It seeds a verified user and returns a JWT. Disabled if `NODE_ENV` is production.

## API Endpoints

### POST /api/auth/register
Register new user
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}
```

### POST /api/auth/verify-email
Verify email with code
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

### POST /api/auth/login
Login with credentials
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

### GET /api/health
Check server status

## Security

- Passwords hashed with bcryptjs (10 rounds)
- JWT tokens with 7-day expiry
- Email verification required before login
- Rate limiting recommended for production
- CORS configured for localhost

## Production Notes

- Replace in-memory storage with MongoDB/PostgreSQL
- Add rate limiting middleware
- Use environment-based CORS whitelist
- Enable HTTPS
- Add request validation/sanitization
- Implement refresh token rotation
- Add logging/monitoring
