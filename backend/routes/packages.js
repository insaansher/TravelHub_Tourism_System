const express = require('express');
const multer = require('multer');
const path = require('path');
const Package = require('../models/Package');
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

// Get all packages
router.get('/', async (req, res) => {
  try {
    const packages = await Package.find();
    res.send(packages);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Get package by id
router.get('/:id', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);
    if (!package) {
      return res.status(404).send();
    }
    res.send(package);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Create package (Admin only)
router.post('/', auth, roleAuth(['Admin']), upload.single('image'), async (req, res) => {
  try {
    const package = new Package({
      ...req.body,
      image: req.file ? req.file.path.replace(/\\/g, '/') : null
    });
    await package.save();
    res.status(201).send(package);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Update package (Admin only)
router.patch('/:id', auth, roleAuth(['Admin']), upload.single('image'), async (req, res) => {
  try {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['title', 'price', 'duration', 'description', 'image'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
      return res.status(400).send({ error: 'Invalid updates!' });
    }

    const package = await Package.findById(req.params.id);
    if (!package) {
      return res.status(404).send();
    }

    updates.forEach(update => package[update] = req.body[update]);
    if (req.file) {
      package.image = req.file.path;
    }
    await package.save();
    res.send(package);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Delete package (Admin only)
router.delete('/:id', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const package = await Package.findByIdAndDelete(req.params.id);
    if (!package) {
      return res.status(404).send();
    }
    res.send(package);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;