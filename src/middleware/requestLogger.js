const morgan = require('morgan');
const logger = require('../utils/logger');
const stream = { write: msg => logger.info(msg.trim()) };
const requestLogger = morgan(process.env.LOG_LEVEL || 'dev', { stream });
module.exports = requestLogger;
