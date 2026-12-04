const router = require('express').Router();
const c = require('../controllers/playlistController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.getOne).put(c.update).delete(c.remove);
router.post('/:id/tracks', c.addTrack);
router.delete('/:id/tracks/:trackId', c.removeTrack);

module.exports = router;
