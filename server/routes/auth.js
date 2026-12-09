const bcrypt = require('bcryptjs');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { Student } = require('../models');
const { requireAuth, signToken } = require('../middleware/authenticate');
const { cleanText, publicStudent } = require('../utils/profile');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a little and try again.' },
});

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const name = cleanText(req.body.name, 60);
    const email = cleanText(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ error: 'Use a password with at least 8 characters.' });
    if (await Student.exists({ email })) return res.status(409).json({ error: 'An account with that email already exists.' });

    const passwordHash = await bcrypt.hash(password, 12);
    const student = await Student.create({ name, email, passwordHash });
    return res.status(201).json({ token: signToken(student._id), user: publicStudent(student) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'An account with that email already exists.' });
    return next(error);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const email = cleanText(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const student = await Student.findOne({ email }).select('+passwordHash');
    if (!student || !(await bcrypt.compare(password, student.passwordHash))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    return res.json({ token: signToken(student._id), user: publicStudent(student) });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const student = await Student.findById(req.studentId);
    if (!student) return res.status(401).json({ error: 'This account could not be found.' });
    return res.json({ user: publicStudent(student) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
