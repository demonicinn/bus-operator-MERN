const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mailEmailVerify = require('../mail/verify_email');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    //sending verify email
    const token = await bcrypt.hash(email, 10);
    const verification_link = `${process.env.FRONT_URL}/verify/${email}/${token}`;
    const sendMail = await mailEmailVerify.verifyMail({ name: name, email: email, verification_link: verification_link });
    if (!sendMail) return res.status(400).json({ error: 'Please enter valid email' });


    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, role });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });
    if (user.emailVerified=='pending') return res.status(400).json({ error: 'Email not verified' });
    
    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Verify Email
router.post('/verify', async (req, res) => {
  try {
    const { email, token } = req.body;

    const isMatch = await bcrypt.compare(email, token);
    if (!isMatch) return res.status(400).json({ error: 'Invalid request' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid request' });
    if (user.emailVerified=='success') return res.status(400).json({ error: 'Invalid request' });

    user.emailVerified = 'success';
    await user.save();
    res.status(201).json({ message: 'User verified successfully' });
    
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});


module.exports = router;
