const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/myNotifications', authMiddleware, notificationController.getMyNotifications);
router.get('/myNotifications', authMiddleware, notificationController.getMyNotificationsNotificationModel);

module.exports = router;