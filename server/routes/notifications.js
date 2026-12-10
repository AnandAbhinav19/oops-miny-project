const express = require('express');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/authenticate');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [items, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.studentId }).populate('actor', 'name').sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ recipient: req.studentId, readAt: null }),
    ]);
    return res.json({ unreadCount, notifications: items.map((item) => ({
      id: String(item._id), type: item.type, title: item.title, message: item.message,
      actorName: item.actor?.name || 'A student', read: Boolean(item.readAt), createdAt: item.createdAt,
    })) });
  } catch (error) { return next(error); }
});

router.patch('/read-all', requireAuth, async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.studentId, readAt: null }, { $set: { readAt: new Date() } });
    return res.json({ ok: true });
  } catch (error) { return next(error); }
});

router.patch('/:id/read', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid notification.' });
    await Notification.updateOne({ _id: req.params.id, recipient: req.studentId, readAt: null }, { $set: { readAt: new Date() } });
    return res.json({ ok: true });
  } catch (error) { return next(error); }
});

module.exports = router;
