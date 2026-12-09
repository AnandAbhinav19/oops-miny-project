const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 80 },
  detail: { type: String, trim: true, maxlength: 240, default: '' },
  roles: { type: [String], default: [] },
  maxMembers: { type: Number, min: 2, max: 20, default: 5 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
}, { timestamps: true });

module.exports = mongoose.models.Team || mongoose.model('Team', teamSchema);
