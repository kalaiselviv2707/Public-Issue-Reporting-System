const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/myProfile', authMiddleware, userController.getMyProfile);
router.put('/updateProfile', authMiddleware, userController.putUpdateProfile);
router.get('/myIssues', authMiddleware, userController.getMyIssues);
router.get('/myissue/:id', authMiddleware, userController.getMyIssue);

module.exports = router;