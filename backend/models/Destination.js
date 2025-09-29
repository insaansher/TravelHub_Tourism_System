const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  attractions: [{ type: String }],
  image: { type: String }, // URL or path to image
}, { timestamps: true });

module.exports = mongoose.model('Destination', destinationSchema);