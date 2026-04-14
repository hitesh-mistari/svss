const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const authMiddleware = require('../middleware/authMiddleware');

// All match routes are protected
router.use(authMiddleware);

router.post('/swipe', matchController.swipe);
router.get('/', matchController.getMatches);
router.get('/feed', matchController.getFeed);
router.get('/liked', matchController.getLiked);
router.delete('/liked/:targetId', matchController.removeLike);

module.exports = router;
