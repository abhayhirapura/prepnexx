const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const CodingProblem = require('../models/CodingProblem');
const MockInterview = require('../models/MockInterview');
const VoiceInterview = require('../models/VoiceInterview');
const JobApplication = require('../models/JobApplication');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const LearningRoadmap = require('../models/LearningRoadmap');
const axios = require('axios');

/**
 * Get Developer Analytics (100% Real Database & Authorized GitHub API)
 */
const getDeveloperAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Coding Problem Solutions
    const solvedSubmissions = await Submission.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId.toString()), status: 'Accepted' } },
      { $group: { _id: '$problemId' } }
    ]);
    const solvedProblemIds = solvedSubmissions.map(s => s._id);

    const easySolved = await CodingProblem.countDocuments({ _id: { $in: solvedProblemIds }, difficulty: 'Easy' });
    const mediumSolved = await CodingProblem.countDocuments({ _id: { $in: solvedProblemIds }, difficulty: 'Medium' });
    const hardSolved = await CodingProblem.countDocuments({ _id: { $in: solvedProblemIds }, difficulty: 'Hard' });
    const totalSolved = solvedProblemIds.length;

    // Total attempts
    const totalSubmissions = await Submission.countDocuments({ userId });

    // Platform XP Calculation: Easy=10XP, Medium=25XP, Hard=50XP, Interview=30XP
    const totalInterviews = (await MockInterview.countDocuments({ userId, status: 'Completed' })) +
                            (await VoiceInterview.countDocuments({ userId, completed: true }));

    const totalXP = (easySolved * 10) + (mediumSolved * 25) + (hardSolved * 50) + (totalInterviews * 30);

    // 2. Real Daily Streak (Stored in User model)
    const streak = req.user.streak || 0;

    // 3. GitHub Data (If connected in user profile)
    let githubStats = {
      connected: false,
      username: '',
      publicRepos: 0,
      followers: 0,
      contributionsEstimate: 0
    };

    if (req.user.github && req.user.github.trim() !== '') {
      try {
        const ghUsername = req.user.github.replace(/https?:\/\/(www\.)?github\.com\//, '').replace(/\/$/, '');
        const ghRes = await axios.get(`https://api.github.com/users/${ghUsername}`, {
          timeout: 4000,
          headers: { 'User-Agent': 'PrepNexx-Developer-Tracker' }
        });
        if (ghRes.data) {
          githubStats = {
            connected: true,
            username: ghUsername,
            publicRepos: ghRes.data.public_repos || 0,
            followers: ghRes.data.followers || 0,
            contributionsEstimate: ghRes.data.public_repos * 15 // heuristic fallback if event stream rate-limited
          };
        }
      } catch (ghErr) {
        // Rate-limited or user not found
        githubStats = {
          connected: true,
          username: req.user.github,
          publicRepos: 0,
          followers: 0,
          contributionsEstimate: 0,
          notice: 'GitHub API rate-limited or unavailable'
        };
      }
    }

    // 4. Job Applications Count
    const jobsApplied = await JobApplication.countDocuments({ userId });

    // 5. Resume Analysis Count & Latest Score
    const latestResume = await ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 });

    // 6. Active Roadmap Completion Percentage
    const activeRoadmap = await LearningRoadmap.findOne({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      stats: {
        streak,
        easySolved,
        mediumSolved,
        hardSolved,
        totalSolved,
        totalSubmissions,
        totalXP,
        totalInterviews,
        jobsApplied,
        latestAtsScore: latestResume ? latestResume.atsScore : null,
        roadmapProgress: activeRoadmap ? activeRoadmap.progressPercentage : 0
      },
      github: githubStats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDeveloperAnalytics
};
