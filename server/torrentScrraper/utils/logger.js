// utils/logger.js
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '../logs');

// Create logs directory if it doesn't exist
if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

const getLogFile = () => {
    const date = new Date().toISOString().split('T')[0];
    return path.join(LOG_DIR, `scraper-${date}.log`);
};

const formatLog = (level, message, data = null) => {
    const timestamp = new Date().toISOString();
    const dataStr = data ? `\n${JSON.stringify(data, null, 2)}` : '';
    return `[${timestamp}] [${level}] ${message}${dataStr}\n`;
};

const logger = {
    info: (message, data = null) => {
        const log = formatLog('INFO', message, data);
        console.log(`✓ ${message}`);
        fs.appendFileSync(getLogFile(), log);
    },

    success: (message, data = null) => {
        const log = formatLog('SUCCESS', message, data);
        console.log(`✅ ${message}`);
        fs.appendFileSync(getLogFile(), log);
    },

    warn: (message, data = null) => {
        const log = formatLog('WARN', message, data);
        console.warn(`⚠️  ${message}`);
        fs.appendFileSync(getLogFile(), log);
    },

    error: (message, data = null) => {
        const log = formatLog('ERROR', message, data);
        console.error(`❌ ${message}`);
        fs.appendFileSync(getLogFile(), log);
    },

    debug: (message, data = null) => {
        const log = formatLog('DEBUG', message, data);
        console.debug(`🐛 ${message}`);
        fs.appendFileSync(getLogFile(), log);
    }
};

module.exports = logger;
