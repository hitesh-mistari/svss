const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

// All user routes are protected
router.use(authMiddleware);

router.get('/profiles', userController.getProfiles);
router.get('/profile/:userId', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.get('/settings', userController.getSettings);
router.put('/settings', userController.updateSettings);

module.exports = router;
