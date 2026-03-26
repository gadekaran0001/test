// utils/request-handler.js
const axios = require('axios');
const headersRotator = require('./headers-rotator');
const logger = require('./logger');

/**
 * Advanced HTTP request handler with anti-blocking strategies
 * Features:
 * - Rotating headers and User-Agents
 * - Exponential backoff retry logic
 * - Random delays to simulate human behavior
 * - Connection pooling
 * - Error handling and logging
 */
class RequestHandler {
    constructor(options = {}) {
        this.maxRetries = options.maxRetries || 5;
        this.baseDelay = options.baseDelay || 1000;
        this.minDelay = options.minDelay || 800;
        this.maxDelay = options.maxDelay || 3000;
        this.timeout = options.timeout || 15000;

        // Create axios instance with connection pooling
        this.axiosConfig = {
            timeout: this.timeout,
            maxRedirects: 5,
            validateStatus: (status) => status < 500,
        };
    }

    /**
     * Make HTTP GET request with retry logic and anti-blocking
     */
    async get(url, options = {}) {
        let lastError = null;

        for (let attempt = 0; attempt < this.maxRetries; attempt++) {
            try {
                // Random delay to simulate human behavior
                if (attempt === 0) {
                    const delay = headersRotator.getRandomDelay(this.minDelay, this.maxDelay);
                    logger.debug(`Waiting ${delay}ms before request...`);
                    await this.sleep(delay);
                }

                logger.debug(`Attempting request to ${url} (attempt ${attempt + 1}/${this.maxRetries})`);

                const config = {
                    ...this.axiosConfig,
                    ...options,
                    headers: {
                        ...headersRotator.getHeaders(),
                        ...(options.headers || {}),
                    },
                };

                const response = await axios.get(url, config);

                // Check for rate limiting or blocking responses
                if (response.status === 429) {
                    throw new Error('Rate limited (429)');
                }
                if (response.status === 403) {
                    throw new Error('Forbidden (403) - possible blocking');
                }
                if (response.status === 503) {
                    throw new Error('Service unavailable (503)');
                }

                logger.debug(`✓ Request successful for ${url}`);
                return response;

            } catch (error) {
                lastError = error;
                const errorMsg = error.message || 'Unknown error';

                if (attempt < this.maxRetries - 1) {
                    const backoffDelay = headersRotator.getBackoffDelay(attempt, this.baseDelay);
                    logger.warn(
                        `Request failed (attempt ${attempt + 1}): ${errorMsg}. Retrying in ${backoffDelay}ms...`
                    );
                    await this.sleep(backoffDelay);
                } else {
                    logger.error(
                        `Request failed after ${this.maxRetries} attempts for ${url}`,
                        { error: errorMsg }
                    );
                }
            }
        }

        throw lastError || new Error('Max retries exceeded');
    }

    /**
     * Sleep utility
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get current configuration
     */
    getConfig() {
        return {
            maxRetries: this.maxRetries,
            baseDelay: this.baseDelay,
            minDelay: this.minDelay,
            maxDelay: this.maxDelay,
            timeout: this.timeout,
        };
    }
}

module.exports = new RequestHandler();
