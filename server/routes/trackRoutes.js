const router = require('express').Router();
const c = require('../controllers/trackController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', c.getTracks);
router.get('/meta', c.getMeta);
router.get('/top', c.getTopTracks);
router.get('/mood-playlists', c.getMoodPlaylists);
router.get('/:id', c.getTrack);
router.post('/', authorize('admin'), c.createTrack);
router.put('/:id', authorize('admin'), c.updateTrack);
router.delete('/:id', authorize('admin'), c.deleteTrack);

module.exports = router;
