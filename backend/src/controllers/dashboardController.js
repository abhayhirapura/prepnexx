const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const CodingProblem = require('../models/CodingProblem');
const MockInterview = require('../models/MockInterview');
const JobApplication = require('../models/JobApplication');
const LearningRoadmap = require('../models/LearningRoadmap');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Contest = require('../models/Contest');
const AptitudeAttempt = require('../models/AptitudeAttempt');

/**
 * Get Dashboard Core Metrics and Analytics
 */
const getDashboardMetrics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [problemAttempts, activityDays, interviewAttempts] = await Promise.all([
      Submission.aggregate([
        { $match: { userId, status: { $ne: 'Pending' } } },
        { $group: { _id: '$problemId', total: { $sum: 1 }, accepted: {
          $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] }
        } } }
      ]),
      Submission.aggregate([
        { $match: { userId, createdAt: { $type: 'date' } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } } },
        { $sort: { _id: -1 } }
      ]),
      MockInterview.countDocuments({ userId })
    ]);
    const solvedSubmissions = problemAttempts.filter(attempt => attempt.accepted > 0);
    const submissions = problemAttempts.reduce((sum, attempt) => sum + attempt.total, 0);
    const accepted = problemAttempts.reduce((sum, attempt) => sum + attempt.accepted, 0);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const dayMs = 86_400_000;
    const start = activityDays[0]?._id === today.toISOString().slice(0, 10) ? +today : +today - dayMs;
    let streak = 0;
    while (activityDays[streak]?._id === new Date(start - streak * dayMs).toISOString().slice(0, 10)) streak++;

    const solvedProblemIds = solvedSubmissions.map(s => s._id);

    const easySolved = await CodingProblem.countDocuments({ _id: { $in: solvedProblemIds }, difficulty: 'Easy' });
    const mediumSolved = await CodingProblem.countDocuments({ _id: { $in: solvedProblemIds }, difficulty: 'Medium' });
    const hardSolved = await CodingProblem.countDocuments({ _id: { $in: solvedProblemIds }, difficulty: 'Hard' });
    
    const totalProblems = await CodingProblem.countDocuments();
    const easyTotal = await CodingProblem.countDocuments({ difficulty: 'Easy' });
    const mediumTotal = await CodingProblem.countDocuments({ difficulty: 'Medium' });
    const hardTotal = await CodingProblem.countDocuments({ difficulty: 'Hard' });

    // 3. Interview Stats
    const interviews = await MockInterview.find({ userId, status: 'Completed' })
      .sort({ createdAt: -1 });
    const totalInterviews = interviews.length;
    const avgInterviewScore = totalInterviews > 0
      ? Math.round(interviews.reduce((acc, curr) => acc + curr.overallScore, 0) / totalInterviews)
      : 0;

    // 5. Build Topic/Skill Radar Chart Data
    // Group solved problem counts by topicTags
    const topics = await CodingProblem.aggregate([
      { $match: { _id: { $in: problemAttempts.map(attempt => attempt._id) } } },
      { $unwind: '$topicTags' },
      { $group: { _id: '$topicTags', attempted: { $sum: 1 },
        solved: { $sum: { $cond: [{ $in: ['$_id', solvedProblemIds] }, 1, 0] } }
      } }
    ]);

    const skillsRadar = topics.map(topic => ({
      subject: topic._id,
      A: Math.round(topic.solved / topic.attempted * 100),
      fullMark: 100
    }));

    // 6. Recent Activity Feed
    const recentSubmissions = await Submission.find({ userId })
      .sort({ createdAt: -1 })
      .limit(3)
      .populate('problemId', 'title slug');
      
    const recentInterviews = await MockInterview.find({ userId })
      .sort({ createdAt: -1 })
      .limit(3);

    const activities = [
      ...recentSubmissions.map(s => ({
        type: 'coding',
        title: `Submitted: ${s.problemId?.title || 'Coding Problem'}`,
        status: s.status,
        date: s.createdAt,
        score: s.performanceScore
      })),
      ...recentInterviews.map(i => ({
        type: 'interview',
        title: `${i.type} Mock Interview`,
        status: i.status,
        date: i.createdAt,
        score: i.overallScore
      }))
    ].sort((a, b) => b.date - a.date).slice(0, 5);

    // 7. Recharts Weekly Activity (last 7 days submission history)
    const sevenDaysAgo = new Date(+today - 6 * dayMs);
    const dailySubmissions = await Submission.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId.toString()), createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          submissions: { $sum: 1 },
          accepted: { $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const weeklyActivity = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(+today - i * dayMs);
      const dateStr = d.toISOString().split('T')[0];
      const match = dailySubmissions.find(ds => ds._id === dateStr);
      weeklyActivity.push({
        day: days[d.getUTCDay()],
        Solved: match ? match.accepted : 0,
        Total: match ? match.submissions : 0
      });
    }

    // 8. AI Recommendations
    const recommendations = [];
    if (easySolved < easyTotal) {
      const nextEasy = await CodingProblem.findOne({ _id: { $not: { $in: solvedProblemIds } }, difficulty: 'Easy' });
      if (nextEasy) recommendations.push({ type: 'coding', title: nextEasy.title, desc: 'Practice basic Easy problems to cement core concepts', link: `/coderoom/${nextEasy.slug}` });
    }
    if (mediumSolved < mediumTotal && recommendations.length < 2) {
      const nextMed = await CodingProblem.findOne({ _id: { $not: { $in: solvedProblemIds } }, difficulty: 'Medium' });
      if (nextMed) recommendations.push({ type: 'coding', title: nextMed.title, desc: 'Level up: practice Medium difficulty interview favorites', link: `/coderoom/${nextMed.slug}` });
    }
    if (totalInterviews === 0) {
      recommendations.push({ type: 'interview', title: 'Start HR Interview', desc: 'Try a mock HR interview round to test communication.', link: '/mock-interview' });
    }

    const supplementary = await Promise.allSettled([
      JobApplication.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      LearningRoadmap.findOne({ userId }).sort({ updatedAt: -1 }).select('targetRole progressPercentage -_id').lean(),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).select('atsScore -_id').lean(),
      Contest.find({ startTime: { $gte: new Date() }, status: 'Upcoming' }).sort({ startTime: 1 })
        .limit(5).select('title startTime').lean(),
      AptitudeAttempt.aggregate([
        { $match: { userId } },
        { $group: { _id: null, attempts: { $sum: 1 }, correct: { $sum: { $cond: ['$correct', 1, 0] } } } }
      ])
    ]);
    const [jobs, roadmap, resume, contests, aptitude] = supplementary.map(result =>
      result.status === 'fulfilled' ? { data: result.value } : { error: 'This metric is temporarily unavailable.' }
    );
    if (aptitude.data) aptitude.data = aptitude.data[0] || { attempts: 0, correct: 0 };
    if (jobs.data) {
      jobs.data = {
        saved: jobs.data.find(group => group._id === 'Saved')?.count || 0,
        tracked: jobs.data.filter(group => group._id !== 'Saved').reduce((sum, group) => sum + group.count, 0)
      };
    }

    res.status(200).json({
      streak,
      codingProgress: {
        easy: { solved: easySolved, total: easyTotal },
        medium: { solved: mediumSolved, total: mediumTotal },
        hard: { solved: hardSolved, total: hardTotal },
        totalSolved: solvedProblemIds.length,
        totalAttempted: problemAttempts.length,
        accuracy: submissions ? Math.round(accepted / submissions * 100) : 0,
        totalProblems
      },
      interviewStats: {
        totalInterviews,
        interviewAttempts,
        avgScore: avgInterviewScore
      },
      supplementary: { jobs, roadmap, resume, contests, aptitude },
      skillsRadar,
      weeklyActivity,
      activities,
      recommendations
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardMetrics
};
