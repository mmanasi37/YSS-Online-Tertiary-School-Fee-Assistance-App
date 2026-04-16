const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { getMyNotifications, markRead, markAllRead } = require('../controllers/notificationController');

router.use(authenticateToken);

router.get('/',          getMyNotifications);
router.put('/:id/read',  markRead);
router.put('/read-all',  markAllRead);

module.exports = router;
