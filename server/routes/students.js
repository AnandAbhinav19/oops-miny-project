const express = require('express');
const mongoose = require('mongoose');
const { Connection, Student } = require('../models');
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/authenticate');
const { cleanText, publicStudent } = require('../utils/profile');

const router = express.Router();

router.get('/students', requireAuth, async (req, res, next) => {
  try {
    const filter = { _id: { $ne: req.studentId } };
    if (req.query.saved === 'true') {
      const owner = await Student.findById(req.studentId).select('savedProfiles');
      filter._id = { $in: owner ? owner.savedProfiles : [] };
    }
    const query = cleanText(req.query.query, 80);
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { course: { $regex: escaped, $options: 'i' } },
        { skills: { $regex: escaped, $options: 'i' } },
        { lookingFor: { $regex: escaped, $options: 'i' } },
      ];
    }
    const skill = cleanText(req.query.skill, 32);
    if (skill && skill !== 'All skills') filter.skills = { $regex: skill, $options: 'i' };
    const students = await Student.find(filter)
      .select('name course year bio skills lookingFor')
      .sort({ createdAt: -1 })
      .limit(50);
    return res.json({ students: students.map(publicStudent) });
  } catch (error) {
    return next(error);
  }
});

router.put('/students/:id/saved', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid student.' });
    if (req.params.id === req.studentId) return res.status(400).json({ error: 'You cannot save your own profile.' });
    const target = await Student.findById(req.params.id).select('_id');
    if (!target) return res.status(404).json({ error: 'Student not found.' });
    await Student.updateOne({ _id: req.studentId }, { $addToSet: { savedProfiles: target._id } });
    return res.json({ saved: true });
  } catch (error) {
    return next(error);
  }
});

router.delete('/students/:id/saved', requireAuth, async (req, res, next) => {
  try {
    await Student.updateOne({ _id: req.studentId }, { $pull: { savedProfiles: req.params.id } });
    return res.json({ saved: false });
  } catch (error) {
    return next(error);
  }
});

router.post('/students/:id/connect', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid student.' });
    if (req.params.id === req.studentId) return res.status(400).json({ error: 'You cannot connect with yourself.' });
    const recipient = await Student.findById(req.params.id).select('_id');
    if (!recipient) return res.status(404).json({ error: 'Student not found.' });
    let request = await Connection.findOne({ requester: req.studentId, recipient: recipient._id });
    if (request && request.status !== 'declined') return res.json({ status: request.status });
    if (request) {
      request.status = 'pending';
      await request.save();
    } else {
      try {
        request = await Connection.create({ requester: req.studentId, recipient: recipient._id, status: 'pending' });
      } catch (error) {
        if (error.code !== 11000) throw error;
        request = await Connection.findOne({ requester: req.studentId, recipient: recipient._id });
        return res.json({ status: request.status });
      }
    }
    const requester = await Student.findById(req.studentId).select('name');
    await Notification.create({
      recipient: recipient._id, actor: req.studentId, connection: request._id,
      type: 'connection_request', title: 'New connection request',
      message: `${requester?.name || 'A student'} sent you a connection request.`,
    });
    return res.status(201).json({ status: 'pending' });
  } catch (error) { return next(error); }
});

router.get('/connections/sent', requireAuth, async (req, res, next) => {
  try {
    const requests = await Connection.find({ requester: req.studentId }).select('recipient status');
    return res.json({ requests: requests.map((request) => ({ id: String(request.recipient), status: request.status })) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
