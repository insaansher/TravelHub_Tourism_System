const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: String, required: true }, // e.g., "3 days 2 nights"
  description: { type: String, required: true },
  image: { type: String }, // URL or path to image
}, { timestamps: true });

module.exports = mongoose.model('Package', packageSchema);