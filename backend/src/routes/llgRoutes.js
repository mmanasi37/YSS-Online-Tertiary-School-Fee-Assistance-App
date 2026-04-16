const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  getPendingEndorsements,
  getAllEndorsements,
  endorseApplication,
  rejectEndorsement,
} = require('../controllers/llgController');

router.use(authenticateToken, requireRole('llg_president'));

router.get('/pending', getPendingEndorsements);
router.get('/all',     getAllEndorsements);
router.put('/applications/:id/endorse', endorseApplication);
router.put('/applications/:id/reject',  rejectEndorsement);

module.exports = router;
