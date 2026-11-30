const jdoodleService = require('./jdoodleService');

/**
 * Backward compatibility alias mapping Judge0 calls to JDoodle Service
 */
module.exports = {
  runCodeStandalone: jdoodleService.runCodeStandalone,
  getLanguageId: () => 63
};
