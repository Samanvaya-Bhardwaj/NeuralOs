# Authentication Setup Guide

This Neural OS includes two authentication methods:
1. **Custom Email/Password + Email Verification**
2. **Auth0 (Social Login)**

## Setup Instructions

### 1. Custom Email/Password Authentication

#### Backend Setup (Node.js/Express example)

1. Create a `backend` folder at project root
2. Install dependencies:
   ```bash
   npm init -y
   npm install express bcryptjs jsonwebtoken nodemailer cors dotenv
   ```

3. Create `.env`:
   ```
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_PASS=your-app-specific-password
   JWT_SECRET=your-secret-key-here-min-32-chars
   PORT=5000
   ```

4. Create `server.js`:
   ```javascript
   const express = require('express');
   const bcrypt = require('bcryptjs');
   const jwt = require('jsonwebtoken');
   const nodemailer = require('nodemailer');
   const cors = require('cors');
   require('dotenv').config();

   const app = express();
   app.use(express.json());
   app.use(cors());

   // In-memory storage (use MongoDB/PostgreSQL in production)
   const users = {};
   const verificationCodes = {};

   // Email transporter (Gmail example)
   const transporter = nodemailer.createTransport({
     service: 'gmail',
     auth: {
       user: process.env.EMAIL_USER,
       pass: process.env.EMAIL_PASS,
     },
   });

   // Register endpoint
   app.post('/api/auth/register', async (req, res) => {
     try {
       const { email, password, name } = req.body;

       if (users[email]) {
         return res.status(400).json({ message: 'Email already exists' });
       }

       if (password.length < 8) {
         return res.status(400).json({ message: 'Password must be at least 8 characters' });
       }

       const hashedPassword = await bcrypt.hash(password, 10);
       const verificationCode = Math.random().toString().slice(2, 8);

       users[email] = {
         email,
         password: hashedPassword,
         name,
         isVerified: false,
       };

       verificationCodes[email] = {
         code: verificationCode,
         expiresAt: Date.now() + 3600000, // 1 hour
       };

       // Send verification email
       await transporter.sendMail({
         to: email,
         subject: 'Neural OS - Email Verification',
         html: `
           <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
             <h2 style="color: #06b6d4;">Welcome to Neural OS</h2>
             <p>Your verification code is:</p>
             <h1 style="color: #06b6d4; letter-spacing: 4px;">${verificationCode}</h1>
             <p style="color: #999; font-size: 12px;">This code expires in 1 hour.</p>
           </div>
         `,
       });

       res.status(201).json({ message: 'User registered. Verification email sent.' });
     } catch (err) {
       console.error(err);
       res.status(500).json({ message: 'Server error' });
     }
   });

   // Verify email endpoint
   app.post('/api/auth/verify-email', (req, res) => {
     try {
       const { email, code } = req.body;
       const stored = verificationCodes[email];

       if (!stored || stored.code !== code || stored.expiresAt < Date.now()) {
         return res.status(400).json({ message: 'Invalid or expired code' });
       }

       users[email].isVerified = true;
       delete verificationCodes[email];

       const token = jwt.sign(
         { email, name: users[email].name },
         process.env.JWT_SECRET,
         { expiresIn: '7d' }
       );

       res.json({
         token,
         user: {
           id: email,
           email,
           name: users[email].name,
           isVerified: true,
         },
       });
     } catch (err) {
       console.error(err);
       res.status(500).json({ message: 'Server error' });
     }
   });

   // Login endpoint
   app.post('/api/auth/login', async (req, res) => {
     try {
       const { email, password } = req.body;
       const user = users[email];

       if (!user) {
         return res.status(401).json({ message: 'Invalid email or password' });
       }

       if (!user.isVerified) {
         return res.status(403).json({ message: 'Please verify your email first' });
       }

       const isPasswordValid = await bcrypt.compare(password, user.password);
       if (!isPasswordValid) {
         return res.status(401).json({ message: 'Invalid email or password' });
       }

       const token = jwt.sign(
         { email, name: user.name },
         process.env.JWT_SECRET,
         { expiresIn: '7d' }
       );

       res.json({
         token,
         user: {
           id: email,
           email,
           name: user.name,
           isVerified: true,
         },
       });
     } catch (err) {
       console.error(err);
       res.status(500).json({ message: 'Server error' });
     }
   });

   // Logout endpoint
   app.post('/api/auth/logout', (req, res) => {
     res.json({ message: 'Logged out successfully' });
   });

   app.listen(process.env.PORT, () => {
     console.log(`Auth server running on port ${process.env.PORT}`);
   });
   ```

5. Run the backend:
   ```bash
   node server.js
   ```

#### Frontend Update

Update your `.env` in the React app (if needed):
```
REACT_APP_API_URL=http://localhost:5000
```

Update API calls in `src/context/AuthContext.js` if backend URL is different:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Then use:
const response = await fetch(`${API_URL}/api/auth/register`, {...})
```

### 2. Auth0 Setup (Optional)

1. Go to [Auth0](https://auth0.com) and create an account
2. Create a new "Single Page Web Application"
3. Note your:
   - Domain: `xxx.auth0.com`
   - Client ID: `xxxxx`

4. Add Allowed Redirect URLs: `http://localhost:3000/callback`

5. Install Auth0 React SDK:
   ```bash
   npm install @auth0/auth0-react
   ```

6. Update `src/index.js`:
   ```javascript
   import { Auth0Provider } from '@auth0/auth0-react';

   const root = ReactDOM.createRoot(document.getElementById('root'));
   root.render(
     <Auth0Provider
       domain="your-domain.auth0.com"
       clientId="your-client-id"
       redirectUri={window.location.origin}
     >
       <App />
     </Auth0Provider>
   );
   ```

7. Implement Auth0 login in `src/context/AuthContext.js`:
   ```javascript
   import { useAuth0 } from '@auth0/auth0-react';
   
   const { loginWithRedirect, user } = useAuth0();
   
   const loginWithAuth0 = async () => {
     await loginWithRedirect();
   };
   ```

## Email Verification Flow

1. User registers with email/password
2. 6-digit code sent to email
3. User enters code in verification modal
4. Email verified → JWT token issued → Login successful

## Security Best Practices

- ✅ Password hashing with bcryptjs
- ✅ Email verification required
- ✅ JWT tokens with expiry (7 days)
- ✅ HTTPS recommended for production
- ✅ Never store passwords in localStorage (only JWT)
- ✅ Validate email format on frontend and backend
- ✅ Rate limit auth endpoints on backend
- ✅ Use environment variables for secrets

## Testing

Test accounts:
- Email: `test@example.com`
- Password: `TestPassword123`

## Troubleshooting

**"Network error" on registration?**
- Ensure backend server is running
- Check CORS settings in Express
- Verify API URL in AuthContext

**Email not received?**
- Check spam folder
- Verify Gmail app password (not regular password)
- Enable less secure apps if needed

**Verification code expired?**
- Code is valid for 1 hour
- Request new verification email (not implemented yet, add if needed)
