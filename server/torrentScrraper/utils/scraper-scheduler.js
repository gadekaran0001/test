// utils/scraper-scheduler.js
const cron = require('node-cron');
const logger = require('./logger');

class ScraperScheduler {
    constructor(scrapeFunction) {
        this.scrapeFunction = scrapeFunction;
        this.isRunning = false;
        this.task = null;
    }

    /**
     * Schedule scraper to run at specified times
     * Example: '0 0 * * *' - Daily at midnight
    
scheduleDaily(cronExpression = '0 0 * * *', taskName = 'Daily Scrape') {
    if (this.task) {
        logger.warn('Scheduler already running. Stopping previous task.');
        this.task.stop();
    }

    this.task = cron.schedule(cronExpression, async () => {
        if (this.isRunning) {
            logger.warn(`${taskName} is already running. Skipping duplicate.`);
            return;
        }

        this.isRunning = true;
        try {
            logger.info(`Starting scheduled task: ${taskName}`);
            await this.scrapeFunction();
            logger.success(`Completed scheduled task: ${taskName}`);
        } catch (err) {
            logger.error(`Scheduled task failed: ${taskName}`, { error: err.message });
        } finally {
            this.isRunning = false;
        }
    });

    logger.info(`Scheduler started with cron expression: ${cronExpression}`);
    return this.task;
}

    /**
     * Run scraper immediately
     */
    async runNow() {
        if (this.isRunning) {
            logger.warn('Scraper is already running.');
            return false;
        }

        this.isRunning = true;
        try {
            logger.info('Starting immediate scrape...');
            await this.scrapeFunction();
            logger.success('Immediate scrape completed');
            return true;
        } catch (err) {
            logger.error('Immediate scrape failed', { error: err.message });
            return false;
        } finally {
            this.isRunning = false;
        }
    }

    /**
     * Stop scheduler
     */
    stop() {
        if (this.task) {
            this.task.stop();
            logger.info('Scheduler stopped');
        }
    }

    /**
     * Get scheduler status
     */
    getStatus() {
        return {
            isRunning: this.isRunning,
            isScheduled: !!this.task,
            taskValid: this.task ? this.task.status === 'scheduled' : false
        };
    }
}

module.exports = ScraperScheduler;
