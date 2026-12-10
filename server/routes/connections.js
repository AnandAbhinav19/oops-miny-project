const express = require('express');
const mongoose = require('mongoose');
const { Connection } = require('../models');
const Notification = require('../models/Notification');
const { requireAuth } = require('../middleware/authenticate');

const router = express.Router();

router.get('/incoming', requireAuth, async (req, res, next) => {
  try {
    const requests = await Connection.find({ recipient: req.studentId, status: 'pending' })
      .populate('requester', 'name course year skills bio lookingFor')
      .sort({ createdAt: -1 }).limit(50);
    return res.json({ requests: requests.filter((item) => item.requester).map((item) => ({
      id: String(item._id), createdAt: item.createdAt,
      requester: { id: String(item.requester._id), name: item.requester.name,
        course: item.requester.course || '', year: item.requester.year || 1,
        skills: item.requester.skills || [], bio: item.requester.bio || '',
        lookingFor: item.requester.lookingFor || '' },
    })) });
  } catch (error) { return next(error); }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid connection request.' });
    if (!['accepted', 'declined'].includes(status)) return res.status(400).json({ error: 'Choose accept or decline.' });
    const connection = await Connection.findOneAndUpdate(
      { _id: req.params.id, recipient: req.studentId, status: 'pending' },
      { $set: { status } }, { returnDocument: 'after' }
    );
    if (!connection) {
      const exists = await Connection.exists({ _id: req.params.id, recipient: req.studentId });
      return res.status(exists ? 409 : 404).json({ error: exists ? 'This request has already been answered.' : 'Request not found.' });
    }
    const accepted = status === 'accepted';
    await Notification.create({
      recipient: connection.requester, actor: req.studentId, connection: connection._id,
      type: accepted ? 'connection_accepted' : 'connection_declined',
      title: accepted ? 'Connection request accepted' : 'Connection request declined',
      message: accepted ? 'Your connection request was accepted.' : 'Your connection request was declined.',
    });
    return res.json({ id: String(connection._id), status });
  } catch (error) { return next(error); }
});

module.exports = router;
