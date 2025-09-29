const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

// Get all users (Admin only)
router.get('/', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.send(users);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Create new user (Admin only)
router.post('/', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).send({ error: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 8);
    
    // Create user
    const user = new User({ 
      name, 
      email, 
      password: hashedPassword, 
      role: role || 'Traveler' 
    });
    
    await user.save();
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.status(201).send(userResponse);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Update user role/block (Admin only)
router.patch('/:id', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['role', 'isBlocked'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
      return res.status(400).send({ error: 'Invalid updates!' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).send();
    }

    updates.forEach(update => user[update] = req.body[update]);
    await user.save();
    res.send(user);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Delete user (Admin only)
router.delete('/:id', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).send();
    }
    res.send(user);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;