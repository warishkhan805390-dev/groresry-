const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String },
  image: { type: String, required: true },
  link: { type: String },
  type: { type: String, enum: ['hero', 'offer', 'category'], default: 'hero' },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  backgroundColor: { type: String },
  textColor: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Banner', bannerSchema);
