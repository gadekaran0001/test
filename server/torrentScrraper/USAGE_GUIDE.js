// Example usage with all features
/*

=== BASIC USAGE ===

// In index.js - Run scraper once
node index.js

=== ADVANCED SCHEDULING ===

// To use scheduling, uncomment this code:

const ScraperScheduler = require('./utils/scraper-scheduler');

// Create scheduler instance
const scheduler = new ScraperScheduler(scrapeYTS);

// Option 1: Run daily at midnight
scheduler.scheduleDaily('0 0 * * *', 'Daily YTS Scrape');

// Option 2: Run every 6 hours

// Option 3: Run 3 times a day (midnight, 8am, 4pm)
scheduler.scheduleDaily('0 0,8,16 * * *', 'Multiple Times Daily');

// Check status anytime
setInterval(() => {
    const status = scheduler.getStatus();
    console.log('Scheduler Status:', status);
}, 60000); // Every minute

=== DATABASE QUERIES TO CHECK PROGRESS ===

    // 1. Check current scraping progress
    db.scrapingprogresses.findOne({ source: 'yts' })
Result will show:
{
    source: 'yts',
        currentPage: 15,          // Resume from page 16 next time
            totalMoviesScraped: 450,
                newMoviesFound: 45,
                    duplicatesSkipped: 405,
                        status: 'completed',      // or 'running', 'error'
                            lastScrapedAt: ISODate("2024-03-26T10:30:00Z")
}

// 2. Find all newly discovered movies
db.movies.find({ isNew: true }).sort({ firstScrapedAt: -1 })

// 3. Find movies with high seeds
db.movies.find({ seeds: { $gte: 100 } }).sort({ seeds: -1 }).limit(20)

// 4. See movies added in last 24 hours
db.movies.find({
    firstScrapedAt: {
        $gte: new Date(new Date() - 24 * 60 * 60 * 1000)
    }
})

// 5. Check database statistics
db.movies.countDocuments()          // Total movies
db.movies.countDocuments({ isNew: true })  // New movies
db.movies.aggregate([
    { $group: { _id: null, avgSeeds: { $avg: '$seeds' }, maxSeeds: { $max: '$seeds' } } }
])

    === UNDERSTANDING LOGS ===

        Each run creates a log file: logs / scraper - 2024-03 - 26.log

Log shows:
✓ INFO - Regular operations
✅ SUCCESS - Task completed
⚠️  WARN - Non - critical issues
❌ ERROR - Failures logged with details
🐛 DEBUG - Detailed debugging info

Example log flow:
[2024-03 - 26T10:00:00.123Z][INFO] Starting YTS scraper
[2024-03 - 26T10:00:05.456Z][INFO] Found 1250 existing movies in database
[2024-03 - 26T10:00: 10.789Z][INFO] Scraping page 1...
[2024-03 - 26T10:00: 12.234Z][SUCCESS] Page 1: Found 30 movies(5 new, 25 duplicates)
...

=== HANDLING FAILURES ===

    Case 1: Network connection lost at page 15
        - Last saved state: currentPage = 14
            - Logs show: ERROR on page 15
                - Next run: Resumes from page 15
                    - No data loss!

Case 2: MongoDB connection fails
    - Error logged with full details
        - ScrapingProgress stores what happened
            - Can retry after fixing DB connection

Case 3: Empty pages detected
    - After 3 consecutive empty pages, scraper stops
        - Why ? Website might have limited pages
            - Progress saved so next run can verify

                === PERFORMANCE TIPS ===

                    1. Run during off - peak hours(midnight recommended)
2. Check server logs periodically: tail - f logs / scraper -*.log
3. Monitor MongoDB performance:
- Collect statistics: db.movies.stats()
    - Add indexes for searches

4. Database maintenance:
    - Remove old logs: find logs / -mtime + 30 - delete
        - Archive old scraped data if needed

            === TROUBLESHOOTING ===

            Problem: Scraper stuck on same page
Solution: Check logs, increase timeout if network slow
Fix: Manually update ScrapingProgress currentPage

Problem: Too many duplicates being marked
Check: Verify torrentUrl extraction is working
Fix: Inspect website structure, update CSS selectors

Problem: Seeds / peers showing 0
Check: Website source might have changed selectors
Fix: Update jQuery selectors in extractMovieData()

Problem: Out of memory error
Check: Too many movies ? Increase server RAM
Fix: Process in batches, add pagination limits

    === MONITORING SCRIPT(Optional) ===

// Save as monitor.js
const mongoose = require('mongoose');
const ScrapingProgress = require('./models/ScrapingProgress');

setInterval(async () => {
    try {
        const progress = await ScrapingProgress.findOne({ source: 'yts' });
        console.log(`
      Status: ${progress.status}
      Page: ${progress.currentPage} / ${progress.totalPages}
      Movies: ${progress.totalMoviesScraped}
      New: ${progress.newMoviesFound}
      Last Updated: ${progress.lastScrapedAt}
    `);
    } catch (e) {
        console.error('Monitor error:', e.message);
    }
}, 5000); // Check every 5 seconds

=== IMPORTANT NOTES ===

    1. First run might take longer(discovering all pages)
2. Subsequent runs are faster(only updates)
3. Always keep logs for debugging
4. Manually trigger with: await scrapeYTS()
5. Monitor database size long - term

    */
