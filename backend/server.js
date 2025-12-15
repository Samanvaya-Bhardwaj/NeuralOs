const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
const isDev = process.env.NODE_ENV !== 'production';

// Middleware
app.use(express.json());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5000'],
  credentials: true,
}));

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

// Verify transporter connection
transporter.verify((error, success) => {
  if (error) {
    console.error('Email config error:', error);
  } else {
    console.log('✓ Email service ready');
  }
});

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    if (users[email]) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification code
    const verificationCode = Math.random().toString().slice(2, 8);

    // Store user (not verified yet)
    users[email] = {
      email,
      password: hashedPassword,
      name,
      isVerified: false,
      createdAt: new Date(),
    };

    // Store verification code
    verificationCodes[email] = {
      code: verificationCode,
      expiresAt: Date.now() + 3600000, // 1 hour
      attempts: 0,
    };

    // Send verification email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Neural OS - Email Verification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #06b6d4; margin-bottom: 20px;">Welcome to Neural OS</h2>
          
          <p style="font-size: 16px; margin-bottom: 20px;">Hi ${name},</p>
          
          <p style="font-size: 14px; margin-bottom: 20px;">Your verification code is:</p>
          
          <div style="background: #f0f9ff; border: 2px solid #06b6d4; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #06b6d4; letter-spacing: 6px; margin: 0; font-size: 32px;">${verificationCode}</h1>
          </div>
          
          <p style="font-size: 12px; color: #999; margin-top: 20px;">
            ⏰ This code expires in 1 hour<br>
            🔒 Do not share this code with anyone
          </p>
          
          <hr style="border: none; border-top: 1px solid #e0e7ff; margin: 30px 0;">
          
          <p style="font-size: 11px; color: #999;">
            If you didn't request this code, please ignore this email.<br>
            <a href="https://neuralosmeta.web.app" style="color: #06b6d4; text-decoration: none;">Neural OS</a> © 2025
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.status(201).json({
      message: 'User registered successfully. Check your email for verification code.',
      userId: email,
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/verify-email
app.post('/api/auth/verify-email', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ message: 'Email and code are required' });
    }

    const stored = verificationCodes[email];

    if (!stored) {
      return res.status(400).json({ message: 'No verification code found. Please register first.' });
    }

    // Check code expiry
    if (stored.expiresAt < Date.now()) {
      delete verificationCodes[email];
      return res.status(400).json({ message: 'Verification code has expired. Please register again.' });
    }

    // Check code match
    if (stored.code !== code) {
      stored.attempts = (stored.attempts || 0) + 1;
      if (stored.attempts > 5) {
        delete verificationCodes[email];
        return res.status(400).json({ message: 'Too many attempts. Please register again.' });
      }
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    // Mark email as verified
    users[email].isVerified = true;
    users[email].verifiedAt = new Date();
    delete verificationCodes[email];

    // Issue JWT token
    const token = jwt.sign(
      {
        email,
        name: users[email].name,
        isVerified: true,
      },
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
      message: 'Email verified successfully!',
    });
  } catch (err) {
    console.error('Verify error:', err);
    res.status(500).json({ message: 'Server error during verification' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = users[email];

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email first. Check your inbox for the verification code.' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Issue JWT token
    const token = jwt.sign(
      {
        email,
        name: user.name,
        isVerified: true,
      },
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
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/dev-login (development only)
app.post('/api/auth/dev-login', async (req, res) => {
  try {
    if (!isDev) {
      return res.status(403).json({ message: 'Dev login disabled in production' });
    }

    const { email = 'dev@neuralos.local', name = 'Dev User', password = 'DevPass123!', key } = req.body || {};

    // Optional shared secret for extra safety in dev
    if (process.env.DEV_SEED_SECRET && key !== process.env.DEV_SEED_SECRET) {
      return res.status(401).json({ message: 'Invalid dev key' });
    }

    const safePassword = password.length >= 8 ? password : 'DevPass123!';

    // Create or update a verified user
    if (!users[email]) {
      const hashedPassword = await bcrypt.hash(safePassword, 10);
      users[email] = {
        email,
        password: hashedPassword,
        name,
        isVerified: true,
        createdAt: new Date(),
        verifiedAt: new Date(),
      };
    } else {
      users[email].isVerified = true;
      users[email].verifiedAt = new Date();
    }

    const token = jwt.sign(
      {
        email,
        name: users[email].name,
        isVerified: true,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: email,
        email,
        name: users[email].name,
        isVerified: true,
      },
      message: 'Dev login successful (development only)',
    });
  } catch (err) {
    console.error('Dev login error:', err);
    res.status(500).json({ message: 'Server error during dev login' });
  }
});

// POST /api/auth/logout
app.post('/api/auth/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Auth server is running' });
});

// Simple AI stub
app.post('/api/ai', async (req, res) => {
  try {
    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    // Echo back for now; replace with real model call
    const reply = `AI stub response: ${prompt.slice(0, 500)}`;
    res.json({ reply });
  } catch (err) {
    console.error('AI handler error:', err);
    res.status(500).json({ message: 'AI request failed' });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Neural OS Auth Server Running        ║
║   http://localhost:${PORT}               ║
╚════════════════════════════════════════╝
  `);
});
