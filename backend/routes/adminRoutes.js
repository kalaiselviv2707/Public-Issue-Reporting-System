const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const issueController = require('../controllers/issueController');
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/allUsers', authMiddleware, adminMiddleware, userController.getAllUsers);
router.get('/allIssues', authMiddleware, adminMiddleware, issueController.getAllIssues);
router.put('/updateIssueStatus/:id', authMiddleware, adminMiddleware, notificationController.putUpdateIssueStatus);
router.get('/issueStatus/:id', authMiddleware, adminMiddleware, notificationController.getIssueStatus);
router.delete('/deleteUser/:id', authMiddleware, adminMiddleware, notificationController.deleteDeleteUser);
router.put('/assignIssue/:id', authMiddleware, adminMiddleware, issueController.putAssignIssue);

module.exports = router;