const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { requireAuth } = require('../middlewares/authMiddleware');
const { getContests, registerForContest } = require('../controllers/contestController');

router.get('/', requireAuth, getContests);
router.get('/external', requireAuth, async (req, res, next) => {
  try {
    const { listExternalContests } = require('../services/externalContestService');
    const feed = await listExternalContests();
    const now = Date.now();
    const current = feed.contests.filter(contest => contest.end >= now).slice(0, 40);
    const completed = feed.contests.filter(contest => contest.end < now).slice(-30).reverse();
    res.json({ ...feed, contests: [...current, ...completed], bookmarks: req.user.contestBookmarks || [] });
  } catch (error) {
    next(error);
  }
});
router.put('/external/bookmarks/:id', requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { bookmarked } = req.body;
    if (!/^(?:clist-)?[0-9]{1,16}$/.test(id) || typeof bookmarked !== 'boolean') {
      return res.status(400).json({ message: 'Invalid bookmark.' });
    }
    const filter = { _id: req.user._id };
    if (bookmarked) filter.$or = [{ 'contestBookmarks.199': { $exists: false } }, { contestBookmarks: id }];
    const user = await User.findOneAndUpdate(filter,
      bookmarked ? { $addToSet: { contestBookmarks: id } } : { $pull: { contestBookmarks: id } }, { new: true });
    if (!user) return res.status(409).json({ message: 'The bookmark limit has been reached.' });
    res.json({ bookmarks: user.contestBookmarks });
  } catch (error) {
    next(error);
  }
});
router.post('/:id/register', requireAuth, registerForContest);

module.exports = router;
