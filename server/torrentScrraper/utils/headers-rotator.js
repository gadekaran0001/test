// utils/headers-rotator.js
const logger = require('./logger');

// Premium realistic User-Agents from different browsers and systems
const USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 OPR/107.0.0.0',
    'Mozilla/5.0 (X11; Linux x86_64; rv:109.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
];

const ACCEPT_LANGUAGES = [
    'en-US,en;q=0.9',
    'en-GB,en;q=0.9',
    'en;q=0.9',
    'en-US,en;q=0.8,fr;q=0.6',
    'en-US,en;q=0.7,de;q=0.3',
    'en-US,en;q=0.9,es;q=0.8',
];

const REFERERS = [
    'https://www.google.com/',
    'https://www.bing.com/',
    'https://duckduckgo.com/',
    'https://www.yts-official.top/',
    'https://www.yts.mx/',
    'https://www.yts.am/',
];

/**
 * Get random element from array
 */
function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generate realistic browser headers to avoid blocking
 */
function getHeaders() {
    const headers = {
        // Core headers
        'User-Agent': getRandomElement(USER_AGENTS),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': getRandomElement(ACCEPT_LANGUAGES),
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'max-age=0',
        'Upgrade-Insecure-Requests': '1',

        // Security & Origin headers
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="121", "Google Chrome";v="121"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',

        // Referrer policy
        'Referer': getRandomElement(REFERERS),
        'Referrer-Policy': 'strict-origin-when-cross-origin',

        // Connection headers
        'Connection': 'keep-alive',
        'Keep-Alive': '600',
        'DNT': '1',

        // Additional headers for authenticity
        'Pragma': 'no-cache',
        'Expires': '0',
    };

    return headers;
}

/**
 * Get socket agent configuration for connection pooling
 */
function getAxiosConfig() {
    const { HttpProxyAgent } = require('http');
    const { HttpsProxyAgent } = require('https');

    return {
        timeout: 15000,
        maxRedirects: 5,
        validateStatus: (status) => status < 500, // Don't throw on 4xx responses
        httpAgent: new HttpProxyAgent({ keepAlive: true, maxSockets: 100 }),
        httpsAgent: new HttpsProxyAgent({ keepAlive: true, maxSockets: 100 }),
    };
}

/**
 * Calculate exponential backoff delay
 * Prevents getting rate-limited
 */
function getBackoffDelay(retryCount, baseDelay = 1000) {
    // Formula: baseDelay * (2 ^ retryCount) + random jitter
    const exponentialDelay = baseDelay * Math.pow(2, retryCount);
    const jitteredDelay = exponentialDelay + Math.random() * 1000;
    return jitteredDelay;
}

/**
 * Get random delay between min and max milliseconds
 * Simulates human behavior
 */
function getRandomDelay(minMs = 800, maxMs = 3000) {
    return Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
}

const rotator = {
    getHeaders,
    getAxiosConfig,
    getBackoffDelay,
    getRandomDelay,
    getRandomElement,
    USER_AGENTS,
    ACCEPT_LANGUAGES,
    REFERERS,
};

logger.info('Headers rotator initialized with anti-blocking strategy');

module.exports = rotator;
