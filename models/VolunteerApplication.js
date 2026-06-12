const mongoose = require('mongoose');

const volunteerApplicationSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true },
  areaOfInterest: { type: String, required: true, trim: true },
  motivation: { type: String, required: true, trim: true, maxlength: 1500 },
  status: { type: String, enum: ['pending', 'reviewed', 'accepted', 'rejected'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('VolunteerApplication', volunteerApplicationSchema);
