const { clerkClient } = require('@clerk/clerk-sdk-node');
const User = require('../models/User');
const { frontendOrigin } = require('../config/runtime');

const authError = (status, code, message) => Object.assign(new Error(message), { status, code });

async function authenticateSession(token) {
  if (typeof token !== 'string' || !token) {
    throw authError(401, 'TOKEN_REQUIRED', 'Sign in to continue.');
  }
  if (!process.env.CLERK_SECRET_KEY || process.env.CLERK_SECRET_KEY.includes('placeholder')) {
    throw authError(503, 'AUTH_UNAVAILABLE', 'Authentication service is not configured.');
  }

  let claims;
  try {
    claims = await clerkClient.verifyToken(token, {
      authorizedParties: [frontendOrigin()]
    });
    if (!claims.sub?.startsWith('user_') || !claims.sid?.startsWith('sess_') || claims.sts === 'pending') {
      throw authError(401, 'INVALID_TOKEN', 'A Clerk session token is required.');
    }
  } catch (error) {
    if (error.status) throw error;
    const reason = error.reason;
    console.warn('Clerk token verification failed:', reason || error.name);
    if (['jwk-remote-failed-to-load', 'jwk-failed-to-load'].includes(reason)) {
      throw authError(503, 'AUTH_UNAVAILABLE', 'Authentication service is temporarily unavailable.');
    }
    throw authError(401, 'INVALID_TOKEN', 'Invalid or expired session token.');
  }

  try {
    let user = await User.findOne({ clerkId: claims.sub });
    if (!user) {
      let clerkUser;
      try {
        clerkUser = await clerkClient.users.getUser(claims.sub);
      } catch (error) {
        console.warn('Clerk profile lookup failed:', error.status || error.name);
        throw authError(503, 'PROFILE_UNAVAILABLE', 'Unable to retrieve your account profile.');
      }
      const primary = clerkUser.emailAddresses.find(address => address.id === clerkUser.primaryEmailAddressId);
      const email = primary?.verification?.status === 'verified' ? primary.emailAddress : null;
      const isBootstrapAdmin = email && email.toLowerCase() === process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();
      try {
        user = await User.findOneAndUpdate({ clerkId: claims.sub }, {
          $setOnInsert: {
            email: email || `${claims.sub}@clerk.user`,
            name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || 'PrepNexx User',
            profilePicture: clerkUser.imageUrl || '',
            role: isBootstrapAdmin ? 'admin' : 'student'
          }
        }, { upsert: true, new: true, runValidators: true });
      } catch (error) {
        if (error.code !== 11000) throw error;
        user = await User.findOne({ clerkId: claims.sub });
        if (!user) {
          throw authError(409, 'ACCOUNT_CONFLICT', 'Your account could not be linked automatically.');
        }
      }
    }

    return user;
  } catch (error) {
    if (error.status) throw error;
    console.error('Account storage failed:', error.name);
    throw authError(503, 'ACCOUNT_UNAVAILABLE', 'Account storage is temporarily unavailable.');
  }
}

const requireAuth = async (req, res, next) => {
  try {
    const token = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization || '')?.[1];
    req.user = await authenticateSession(token);
    req.auth = { userId: req.user.clerkId };
    next();
  } catch (error) {
    res.status(error.status || 500).json({ code: error.code, message: error.message });
  }
};

/**
 * Role-Based Authorization Guard for Administrators
 * Never relies on client headers. Verifies database-backed user role.
 */
const requireAdmin = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
    return res.status(403).json({ message: 'Forbidden. Administrator privileges required.' });
  }

  next();
};

module.exports = { requireAuth, requireAdmin, authenticateSession };
