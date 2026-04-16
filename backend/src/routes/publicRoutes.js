const express = require('express');
const router = express.Router();
const { getPublicAnnouncements, getLLGs, getGuidelines } = require('../controllers/publicController');

router.get('/announcements', getPublicAnnouncements);
router.get('/llgs',          getLLGs);
router.get('/guidelines',    getGuidelines);

module.exports = router;
