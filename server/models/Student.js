const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  course: { type: String, trim: true, maxlength: 80, default: '' },
  year: { type: Number, min: 1, max: 10, default: 1 },
  bio: { type: String, trim: true, maxlength: 240, default: '' },
  skills: { type: [String], default: [] },
  lookingFor: { type: String, trim: true, maxlength: 100, default: '' },
  savedProfiles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
}, { timestamps: true });

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
