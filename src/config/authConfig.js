/**
 * Backend Authentication API Documentation
 * 
 * This file documents the required backend endpoints for the Neural OS authentication system.
 * You can implement this with Node.js/Express, Firebase, or any backend platform.
 */

/**
 * POST /api/auth/register
 * Register a new user with email and password
 * 
 * Request:
 * {
 *   "email": "user@example.com",
 *   "password": "hashedPassword",
 *   "name": "John Doe"
 * }
 * 
 * Response (201):
 * {
 *   "message": "User registered. Verification email sent.",
 *   "userId": "user123"
 * }
 * 
 * Response (400):
 * {
 *   "message": "Email already exists" | "Invalid email" | "Password too weak"
 * }
 */

/**
 * POST /api/auth/verify-email
 * Verify email with OTP/code sent to user
 * 
 * Request:
 * {
 *   "email": "user@example.com",
 *   "code": "123456"
 * }
 * 
 * Response (200):
 * {
 *   "token": "jwt_token_here",
 *   "user": {
 *     "id": "user123",
 *     "email": "user@example.com",
 *     "name": "John Doe",
 *     "isVerified": true
 *   }
 * }
 * 
 * Response (400):
 * {
 *   "message": "Invalid verification code" | "Code expired"
 * }
 */

/**
 * POST /api/auth/login
 * Login with email and password
 * 
 * Request:
 * {
 *   "email": "user@example.com",
 *   "password": "password123"
 * }
 * 
 * Response (200):
 * {
 *   "token": "jwt_token_here",
 *   "user": {
 *     "id": "user123",
 *     "email": "user@example.com",
 *     "name": "John Doe",
 *     "isVerified": true
 *   }
 * }
 * 
 * Response (401):
 * {
 *   "message": "Invalid email or password"
 * }
 */

/**
 * POST /api/auth/logout
 * Logout user (optional, invalidate token on backend if needed)
 * 
 * Request: (with Authorization header containing token)
 * 
 * Response (200):
 * {
 *   "message": "Logged out successfully"
 * }
 */

/**
 * EXAMPLE NODE.JS/EXPRESS IMPLEMENTATION
 * ======================================
 * 
 * npm install express bcryptjs jsonwebtoken nodemailer dotenv
 * 
 * const express = require('express');
 * const bcrypt = require('bcryptjs');
 * const jwt = require('jsonwebtoken');
 * const nodemailer = require('nodemailer');
 * const app = express();
 * 
 * app.use(express.json());
 * 
 * // In-memory user storage (use real database in production)
 * const users = {};
 * const verificationCodes = {};
 * 
 * // Email transporter setup
 * const transporter = nodemailer.createTransport({
 *   service: 'gmail',
 *   auth: {
 *     user: process.env.EMAIL_USER,
 *     pass: process.env.EMAIL_PASS
 *   }
 * });
 * 
 * // Register endpoint
 * app.post('/api/auth/register', async (req, res) => {
 *   const { email, password, name } = req.body;
 * 
 *   if (users[email]) {
 *     return res.status(400).json({ message: 'Email already exists' });
 *   }
 * 
 *   const hashedPassword = await bcrypt.hash(password, 10);
 *   const verificationCode = Math.random().toString().slice(2, 8);
 * 
 *   users[email] = { email, password: hashedPassword, name, isVerified: false };
 *   verificationCodes[email] = { code: verificationCode, expiresAt: Date.now() + 3600000 };
 * 
 *   // Send verification email
 *   await transporter.sendMail({
 *     to: email,
 *     subject: 'Neural OS - Email Verification',
 *     html: `<p>Your verification code is: <strong>${verificationCode}</strong></p>`
 *   });
 * 
 *   res.status(201).json({ message: 'User registered. Verification email sent.' });
 * });
 * 
 * // Verify email endpoint
 * app.post('/api/auth/verify-email', (req, res) => {
 *   const { email, code } = req.body;
 *   const stored = verificationCodes[email];
 * 
 *   if (!stored || stored.code !== code || stored.expiresAt < Date.now()) {
 *     return res.status(400).json({ message: 'Invalid or expired code' });
 *   }
 * 
 *   users[email].isVerified = true;
 *   delete verificationCodes[email];
 * 
 *   const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '7d' });
 * 
 *   res.json({
 *     token,
 *     user: { id: email, email, name: users[email].name, isVerified: true }
 *   });
 * });
 * 
 * // Login endpoint
 * app.post('/api/auth/login', async (req, res) => {
 *   const { email, password } = req.body;
 *   const user = users[email];
 * 
 *   if (!user || !await bcrypt.compare(password, user.password)) {
 *     return res.status(401).json({ message: 'Invalid email or password' });
 *   }
 * 
 *   const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '7d' });
 * 
 *   res.json({
 *     token,
 *     user: { id: email, email, name: user.name, isVerified: user.isVerified }
 *   });
 * });
 * 
 * app.listen(5000, () => console.log('Auth server running on port 5000'));
 */

export const AUTH_CONFIG = {
  // Custom Auth
  ENDPOINTS: {
    REGISTER: '/api/auth/register',
    VERIFY_EMAIL: '/api/auth/verify-email',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
  },
  // Validation rules
  PASSWORD_MIN_LENGTH: 8,
  VERIFICATION_CODE_LENGTH: 6,
  TOKEN_EXPIRY: '7d',
  
  // Auth0 Config (fill in your Auth0 details)
  AUTH0: {
    DOMAIN: process.env.REACT_APP_AUTH0_DOMAIN || 'your-domain.auth0.com',
    CLIENT_ID: process.env.REACT_APP_AUTH0_CLIENT_ID || 'your-client-id',
    REDIRECT_URI: process.env.REACT_APP_AUTH0_REDIRECT_URI || 'http://localhost:3000/callback',
    AUDIENCE: 'neural-os-api',
  },
};
