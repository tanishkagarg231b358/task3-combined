const timestamp = () => new Date().toISOString();
const log = (level, msg) => {
  const line = `[${timestamp()}] [${level.toUpperCase()}] ${msg}`;
  level === 'error' ? console.error(line) : level === 'warn' ? console.warn(line) : console.log(line);
};
module.exports = { error: m => log('error', m), warn: m => log('warn', m), info: m => log('info', m), debug: m => log('debug', m) };
