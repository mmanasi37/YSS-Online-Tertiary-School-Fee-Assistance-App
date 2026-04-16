const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const {
  getStats,
  getAllApplications,
  getApplicationDetail,
  updateApplicationStatus,
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
  getAllUsers,
  createLLGPresident,
} = require('../controllers/adminController');

router.use(authenticateToken, requireRole('admin'));

router.get('/stats',                      getStats);
router.get('/applications',               getAllApplications);
router.get('/applications/:id',           getApplicationDetail);
router.put('/applications/:id/status',    updateApplicationStatus);
router.get('/announcements',              getAnnouncements);
router.post('/announcements',             createAnnouncement);
router.delete('/announcements/:id',       deleteAnnouncement);
router.get('/users',                      getAllUsers);
router.post('/users/llg-president',       createLLGPresident);

module.exports = router;
