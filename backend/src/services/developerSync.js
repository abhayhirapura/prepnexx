const DeveloperProfile = require('../models/DeveloperProfile');
const { adapters } = require('./developerProviders');

function syncError(status, message) {
  return Object.assign(new Error(message), { status, expose: true });
}

async function refreshPlatform(filter, platform, scheduled = false) {
  const now = new Date();
  const cooldown = new Date(+now - (scheduled ? 86400000 : 300000));
  const due = { platform, $or: [
    { syncStartedAt: { $exists: false } }, { syncStartedAt: { $lt: cooldown } }
  ], ...(scheduled ? { autoSync: true } : {}) };
  const profile = await DeveloperProfile.findOneAndUpdate({
    ...filter, platforms: { $elemMatch: due }
  }, { $set: { 'platforms.$.syncStartedAt': now } }, { new: true });
  if (!profile) throw syncError(409, 'Link a supported profile first or wait between sync attempts.');
  const { handle } = profile.platforms.find(connection => connection.platform === platform);

  let metrics;
  try {
    metrics = await adapters[platform](handle);
  } catch (error) {
    throw syncError(error.response?.status === 429 ? 429 : 502,
      'The provider could not refresh this profile. Previously synced data is still available.');
  }
  const updated = await DeveloperProfile.findOneAndUpdate({
    ...filter, platforms: { $elemMatch: { platform, handle, syncStartedAt: now } }
  }, { $set: { 'platforms.$.metrics': metrics, 'platforms.$.source': 'api', 'platforms.$.updatedAt': new Date() } }, { new: true });
  if (!updated) throw syncError(409, 'The connection changed during synchronization.');
  return updated;
}

function startDeveloperSync() {
  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try {
      const cutoff = new Date(Date.now() - 86400000);
      for (const platform of Object.keys(adapters)) {
        const profiles = await DeveloperProfile.find({ platforms: { $elemMatch: { platform, autoSync: true,
          $or: [{ syncStartedAt: { $exists: false } }, { syncStartedAt: { $lt: cutoff } }]
        } } }).select('_id').limit(2).lean();
        for (const profile of profiles) {
          try { await refreshPlatform({ _id: profile._id }, platform, true); } catch (error) {
            if (error.status !== 409) console.warn('Scheduled developer sync unavailable:', platform, error.status || 500);
          }
        }
      }
    } catch {
      console.warn('Scheduled developer sync database unavailable.');
    } finally {
      running = false;
    }
  }, 300000);
  timer.unref();
  return timer;
}

module.exports = { refreshPlatform, startDeveloperSync };
