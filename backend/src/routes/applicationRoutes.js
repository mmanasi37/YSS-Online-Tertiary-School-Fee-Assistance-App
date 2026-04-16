const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  submitApplication,
  getMyApplications,
  getApplicationById,
  uploadDocument,
  getApplicationDocuments,
} = require('../controllers/applicationController');

router.use(authenticateToken);

router.post('/',                          requireRole('student'), submitApplication);
router.get('/my',                         requireRole('student'), getMyApplications);
router.get('/:id',                        getApplicationById);
router.post('/:id/documents',             requireRole('student'), upload.single('document'), uploadDocument);
router.get('/:id/documents',              getApplicationDocuments);

module.exports = router;
