const express = require('express');
const multer = require('multer');
const path = require('path');
const Destination = require('../models/Destination');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

// Multer setup for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Get all destinations
router.get('/', async (req, res) => {
  try {
    const destinations = await Destination.find();
    res.send(destinations);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Get destination by id
router.get('/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).send();
    }
    res.send(destination);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Create destination (Admin only)
router.post('/', auth, roleAuth(['Admin']), upload.single('image'), async (req, res) => {
  try {
    const destination = new Destination({
      ...req.body,
      image: req.file ? req.file.path.replace(/\\/g, '/') : null
    });
    await destination.save();
    res.status(201).send(destination);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Update destination (Admin only)
router.patch('/:id', auth, roleAuth(['Admin']), upload.single('image'), async (req, res) => {
  try {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['title', 'location', 'description', 'attractions', 'image'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
      return res.status(400).send({ error: 'Invalid updates!' });
    }

    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).send();
    }

    updates.forEach(update => destination[update] = req.body[update]);
    if (req.file) {
      destination.image = req.file.path;
    }
    await destination.save();
    res.send(destination);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Delete destination (Admin only)
router.delete('/:id', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) {
      return res.status(404).send();
    }
    res.send(destination);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;