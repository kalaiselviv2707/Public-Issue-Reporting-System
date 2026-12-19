const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/issue', authMiddleware, issueController.getIssue);
router.get('/issue/:title', authMiddleware, issueController.getIssueByTitle);
router.post('/addIssueTrack', authMiddleware, issueController.postAddIssueTrack);
router.put('/updateIssue/:id', authMiddleware, issueController.putUpdateIssue);

module.exports = router;