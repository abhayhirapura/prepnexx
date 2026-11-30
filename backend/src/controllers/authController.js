const User = require('../models/User');

/**
 * Sync Clerk User to Database
 */
const syncProfile = async (req, res, next) => {
  try {
    const user = req.user;
    await User.updateOne({ _id: user._id }, { $set: { lastActive: new Date() } });
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Current User Profile
 */
const getProfile = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

/**
 * Update Profile Settings (User can update details, but CANNOT self-promote role)
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, skills, education, github, linkedin, portfolio } = req.body;
    const user = req.user;

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (skills) user.skills = skills;
    if (education) user.education = education;
    if (github !== undefined) user.github = github;
    if (linkedin !== undefined) user.linkedin = linkedin;
    if (portfolio !== undefined) user.portfolio = portfolio;

    await user.save();
    res.status(200).json({ success: true, message: 'Profile updated successfully', user });
  } catch (error) {
    next(error);
  }
};

/**
 * Secure Admin Promotion Endpoint (Requires existing Admin/Superadmin)
 */
const assignRole = async (req, res, next) => {
  try {
    const { targetUserId, newRole } = req.body;

    if (!['student', 'admin'].includes(newRole)) {
      return res.status(400).json({ message: 'Invalid role specified.' });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    targetUser.role = newRole;
    await targetUser.save();

    res.status(200).json({ 
      success: true, 
      message: `User ${targetUser.email} role updated to ${newRole}`, 
      user: targetUser 
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  syncProfile,
  getProfile,
  updateProfile,
  assignRole
};
