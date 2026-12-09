const express = require('express');
const { Student } = require('../models');
const { requireAuth } = require('../middleware/authenticate');
const { cleanSkills, cleanText, publicStudent } = require('../utils/profile');

const router = express.Router();

router.patch('/', requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = cleanText(req.body.name, 60);
    if (req.body.course !== undefined) updates.course = cleanText(req.body.course, 80);
    if (req.body.year !== undefined) updates.year = Math.max(1, Math.min(10, Number(req.body.year) || 1));
    if (req.body.bio !== undefined) updates.bio = cleanText(req.body.bio, 240);
    if (req.body.skills !== undefined) updates.skills = cleanSkills(req.body.skills);
    if (req.body.lookingFor !== undefined) updates.lookingFor = cleanText(req.body.lookingFor, 100);
    if (updates.name !== undefined && updates.name.length < 2) {
      return res.status(400).json({ error: 'Please enter a name with at least 2 characters.' });
    }
    const student = await Student.findByIdAndUpdate(req.studentId, updates, { returnDocument: 'after', runValidators: true });
    if (!student) return res.status(404).json({ error: 'Profile not found.' });
    return res.json({ user: publicStudent(student) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
