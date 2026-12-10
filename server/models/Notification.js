const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  connection: { type: mongoose.Schema.Types.ObjectId, ref: 'Connection', required: true },
  type: { type: String, enum: ['connection_request', 'connection_accepted', 'connection_declined'], required: true },
  title: { type: String, required: true, maxlength: 80 },
  message: { type: String, required: true, maxlength: 200 },
  readAt: { type: Date, default: null },
}, { timestamps: true });

notificationSchema.index({ recipient: 1, createdAt: -1 });
module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
