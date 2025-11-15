const express = require('express');
const { auth } = require('../middleware/auth');
const userController = require('../controllers/userController');
const router = express.Router();

router.get('/me', auth, (req, res) => {
  res.json({ user: req.user });
});


router.post('/update', auth, userController.updateUser);

module.exports = router;
