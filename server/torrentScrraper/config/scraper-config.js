// config/scraper-config.js
/**
 * Scraper Configuration
 * Adjust these settings to fine-tune anti-blocking and performance
 */

module.exports = {
    // ========== REQUEST CONFIGURATION ==========
    request: {
        // Maximum number of retry attempts per page
        maxRetries: 5,

        // Base delay for exponential backoff (milliseconds)
        baseDelay: 1000,

        // Minimum random delay between pages
        minDelayBetweenPages: 1500,

        // Maximum random delay between pages
        maxDelayBetweenPages: 4000,

        // Total request timeout
        timeout: 15000, // 15 seconds
    },

    // ========== SCRAPING CONFIGURATION ==========
    scraping: {
        // Base URL for YTS
        baseUrl: 'https://www.yts-official.top/browse-movies',

        // Maximum consecutive empty pages before stopping
        maxConsecutiveEmptyPages: 3,

        // CSS selector for movie containers
        movieContainerSelector: '.browse-movie-wrap',

        // Should we continue scraping if we hit empty pages?
        stopOnEmptyPages: true,
    },

    // ========== DATABASE CONFIGURATION ==========
    database: {
        // Should we mark discovered movies as "new"?
        markNewMovies: true,

        // Batch size for data insertion
        batchInsertSize: 50,
    },

    // ========== LOGGING CONFIGURATION ==========
    logging: {
        // Log level: 'debug', 'info', 'warn', 'error'
        level: 'info',

        // Save logs to file
        saveToFile: true,

        // Log directory
        logDir: './logs',

        // Console output enabled
        consoleOutput: true,

        // Show detailed statistics
        showStatistics: true,
    },

    // ========== ANTI-BLOCKING CONFIGURATION ==========
    antiBlocking: {
        // Enable header rotation
        rotateHeaders: true,

        // Enable random delays between requests
        useRandomDelays: true,

        // Enable exponential backoff
        useExponentialBackoff: true,

        // Enable connection pooling
        useConnectionPooling: true,

        // List of User-Agents to rotate
        // Leave empty to use defaults from headers-rotator.js
        customUserAgents: [],

        // List of referers to rotate
        // Leave empty to use defaults from headers-rotator.js
        customReferers: [],
    },

    // ========== PERFORMANCE TUNING ==========
    performance: {
        // Maximum concurrent page scrapes
        maxConcurrentPages: 1, // Keep at 1 for safety

        // Enable progress tracking
        trackProgress: true,

        // Clear old logs after X days
        clearLogsAfterDays: 30,
    }
};

/**
 * PRESET CONFIGURATIONS
 * 
 * Use one of these presets for different scenarios:
 */

const presets = {
    // Conservative: Safest, slowest
    conservative: {
        request: {
            maxRetries: 7,
            baseDelay: 2000,
            minDelayBetweenPages: 3000,
            maxDelayBetweenPages: 8000,
            timeout: 20000,
        }
    },

    // Balanced: Good balance (DEFAULT)
    balanced: {
        request: {
            maxRetries: 5,
            baseDelay: 1000,
            minDelayBetweenPages: 1500,
            maxDelayBetweenPages: 4000,
            timeout: 15000,
        }
    },

    // Aggressive: Faster, riskier
    aggressive: {
        request: {
            maxRetries: 3,
            baseDelay: 500,
            minDelayBetweenPages: 800,
            maxDelayBetweenPages: 2000,
            timeout: 10000,
        }
    },

    // LightningFast: Maximum speed (may get blocked!)
    lightningFast: {
        request: {
            maxRetries: 2,
            baseDelay: 200,
            minDelayBetweenPages: 500,
            maxDelayBetweenPages: 1000,
            timeout: 8000,
        }
    }
};

/**
 * USAGE:
 * 
 * 1. Use default configuration:
 *    const config = require('./config/scraper-config');
 * 
 * 2. Use a preset:
 *    const config = require('./config/scraper-config');
 *    Object.assign(config, presets.conservative);
 * 
 * 3. Custom configuration:
 *    const config = require('./config/scraper-config');
 *    config.request.maxRetries = 10;
 *    config.request.minDelayBetweenPages = 5000;
 */

module.exports.presets = presets;
