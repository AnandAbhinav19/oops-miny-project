const express = require('express');
const mongoose = require('mongoose');
const { Team } = require('../models');
const { requireAuth } = require('../middleware/authenticate');

const router = express.Router();

router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const teams = await Team.find().populate('members', 'name').sort({ createdAt: -1 }).limit(50);
    return res.json({ teams: teams.map((team) => ({
      id: String(team._id),
      title: team.title,
      detail: team.detail,
      roles: team.roles,
      maxMembers: team.maxMembers,
      members: team.members.map((member) => ({ id: String(member._id), name: member.name })),
    })) });
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/join', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid team.' });
    const team = await Team.findById(req.params.id).select('members maxMembers');
    if (!team) return res.status(404).json({ error: 'Team not found.' });
    if (team.members.some((member) => String(member) === req.studentId)) return res.json({ joined: true });
    if (team.members.length >= team.maxMembers) return res.status(409).json({ error: 'This team is full.' });

    const updated = await Team.findOneAndUpdate(
      { _id: team._id, members: { $ne: req.studentId }, $expr: { $lt: [{ $size: '$members' }, '$maxMembers'] } },
      { $addToSet: { members: req.studentId } },
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(409).json({ error: 'This team is full.' });
    return res.json({ joined: true });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
