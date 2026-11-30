const Contest = require('../models/Contest');
const { isObjectIdOrHexString } = require('mongoose');

function formatContest(contest, userId) {
  const now = Date.now();
  return {
    _id: contest._id, title: contest.title, description: contest.description,
    startTime: contest.startTime, endTime: contest.endTime, problems: contest.problems,
    status: contest.status === 'Completed' || +contest.endTime <= now ? 'Completed' : +contest.startTime > now ? 'Upcoming' : 'Active',
    participantCount: contest.participants.length,
    registered: contest.participants.some(id => id.equals(userId))
  };
}

const getContests = async (req, res, next) => {
  try {
    const contests = await Contest.find().populate('problems', 'title difficulty slug').sort({ startTime: -1 });
    res.status(200).json({ success: true, contests: contests.map(contest => formatContest(contest, req.user._id)) });
  } catch (error) {
    next(error);
  }
};

const registerForContest = async (req, res, next) => {
  try {
    if (!isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Contest not found" });
    const now = new Date();
    const contest = await Contest.findOneAndUpdate(
      { _id: req.params.id, endTime: { $gt: now }, status: { $ne: 'Completed' } },
      { $addToSet: { participants: req.user._id } },
      { new: true }
    ).populate("problems", "title difficulty slug");
    if (!contest) return res.status(404).json({ message: 'Contest not found or registration has closed' });

    res.status(200).json({ success: true, message: 'Registered successfully', contest: formatContest(contest, req.user._id) });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContests,
  registerForContest
};
