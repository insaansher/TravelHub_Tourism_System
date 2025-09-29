const express = require('express');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

// Get bookings (Admin: all, Traveler: own)
router.get('/', auth, async (req, res) => {
  try {
    let bookings;
    if (req.user.role === 'Admin') {
      bookings = await Booking.find().populate('userId').populate('packageId');
    } else {
      bookings = await Booking.find({ userId: req.user._id }).populate('packageId');
    }
    res.send(bookings);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Get booking by id
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('userId').populate('packageId');
    if (!booking) {
      return res.status(404).send();
    }
    if (req.user.role !== 'Admin' && booking.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).send({ error: 'Access denied.' });
    }
    res.send(booking);
  } catch (e) {
    res.status(500).send(e);
  }
});

// Create booking (Traveler only)
router.post('/', auth, roleAuth(['Traveler']), async (req, res) => {
  try {
    // Check if package exists
    const Package = require('../models/Package');
    const packageExists = await Package.findById(req.body.packageId);
    if (!packageExists) {
      return res.status(400).send({ error: 'Package not found' });
    }

    const bookingData = {
      ...req.body,
      userId: req.user._id,
      travelDate: new Date(req.body.travelDate)
    };

    const booking = new Booking(bookingData);
    await booking.save();
    await booking.populate('packageId');
    res.status(201).send(booking);
  } catch (e) {
    console.error('Booking creation error:', e);
    res.status(400).send({ error: e.message });
  }
});

// Update booking (User can edit their own bookings, Admin can update status)
router.patch('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).send();
    }

    // Check permissions
    if (req.user.role !== 'Admin' && booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).send({ error: 'Access denied.' });
    }

    const updates = Object.keys(req.body);
    let allowedUpdates;

    if (req.user.role === 'Admin') {
      // Admin can only update status
      allowedUpdates = ['status'];
    } else {
      // Users can update booking details but not status
      allowedUpdates = ['name', 'email', 'phone', 'travelers', 'travelDate', 'packageType', 'specialRequests'];
      // Recalculate total price if travelers changed
      if (updates.includes('travelers')) {
        const Package = require('../models/Package');
        const packageData = await Package.findById(booking.packageId);
        if (packageData) {
          req.body.totalPrice = packageData.price * req.body.travelers;
        }
      }
    }

    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
      return res.status(400).send({ error: 'Invalid updates!' });
    }

    updates.forEach(update => booking[update] = req.body[update]);
    await booking.save();
    await booking.populate('userId').populate('packageId');
    res.send(booking);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Cancel booking (User can cancel their own bookings)
router.patch('/:id/cancel', auth, roleAuth(['Traveler']), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).send();
    }

    // Check if user owns this booking
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).send({ error: 'Access denied.' });
    }

    // Check if booking can be cancelled (not already approved/rejected/cancelled)
    if (['Approved', 'Rejected', 'Cancelled'].includes(booking.status)) {
      return res.status(400).send({ error: `Cannot cancel a ${booking.status.toLowerCase()} booking.` });
    }

    booking.status = 'Cancelled';
    await booking.save();
    await booking.populate('userId').populate('packageId');
    res.send(booking);
  } catch (e) {
    res.status(400).send(e);
  }
});

// Delete booking (Admin only)
router.delete('/:id', auth, roleAuth(['Admin']), async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).send();
    }
    res.send(booking);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;