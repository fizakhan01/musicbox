const router = require('express').Router();
const c = require('../controllers/libraryController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/likes', c.getLikes);
router.post('/likes/:trackId', c.toggleLike);
router.get('/recent', c.getRecent);
router.post('/recent/:trackId', c.addPlay);

module.exports = router;
