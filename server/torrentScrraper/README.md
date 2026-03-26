# YTS Torrent Scraper - Complete Guide

## 📋 Features Added

### ✅ Progress Tracking & Resume
- **Automatic Resume**: If the scraper stops/crashes, it will resume from the last successful page
- **Detailed Progress**: Tracks current page, total pages, total movies scraped
- **Status Management**: Running, Paused, Completed, Error states

### ✅ Duplicate Prevention
- **Smart Detection**: Identifies new movies vs. existing ones
- **URL-based Tracking**: Uses unique torrent URLs to prevent duplicates
- **New Movie Flag**: Marks newly discovered movies for special handling
- **Seed Tracking**: Updates seed/peer counts for existing movies

### ✅ Comprehensive Logging
- **Terminal Output**: Beautiful formatted console logs with emojis
- **File Logs**: All logs saved to `logs/scraper-YYYY-MM-DD.log`
- **Detailed Stats**: Page-by-page progress, database operations, errors
- **Error Tracking**: Full error messages and stack traces

### ✅ Enhanced Data Collection
- **Seed/Peer Counts**: Tracking seeds, peers, and leeches
- **Quality Info**: Records video quality (720p, 1080p, etc.)
- **File Size**: Captures torrent file sizes
- **Ratings**: Stores movie ratings when available
- **Timestamps**: Tracks when movies were first seen and last updated

### ✅ Pagination Support
- **Multi-page Scraping**: Handles multiple pages automatically
- **Empty Page Detection**: Stops after 3 consecutive empty pages
- **Rate Limiting**: Delays between pages to avoid blocking

### ✅ NEVER-BLOCK ANTI-DETECTION STRATEGY (NEW!)
- **🛡️ Rotating Headers**: 10+ real browser User-Agents
- **🔄 Random Delays**: 1.5-4 second unpredictable delays
- **📡 Realistic Headers**: Security, referrer, and cache headers
- **⚡ Exponential Backoff**: Smart retry logic (5 retries max)
- **🔗 Connection Pooling**: Reuses connections (keep-alive)
- **🚫 Rate Limit Handling**: Detects 429/403/503 errors
- **🎭 Browser Simulation**: Looks like real Chrome/Firefox/Safari
- **⚙️ Configurable**: Presets (Conservative/Balanced/Aggressive/LightningFast)

## 📦 Database Schema Changes

### Movie Model Enhanced Fields
```javascript
{
  title: String,
  year: Number,
  quality: String,           // NEW: 720p, 1080p, etc.
  torrentUrl: String,        // Unique identifier
  magnet: String,            // NEW: Magnet link
  seeds: Number,             // NEW: Current seed count
  peers: Number,             // NEW: Current peer count
  leeches: Number,           // NEW: Current leech count
  size: String,              // NEW: File size
  uploadDate: Date,          // NEW: When uploaded
  rating: Number,            // NEW: IMDB rating
  isNew: Boolean,            // NEW: Tracks if newly found
  firstScrapedAt: Date,      // NEW: First discovery
  lastScrapedAt: Date,       // NEW: Last update
  lastUpdatedAt: Date,       // NEW: Last data change
  lastSeen: Date             // NEW: Last time seen
}
```

### ScrapingProgress Model (NEW)
Tracks the state of ongoing or completed scraping jobs:
```javascript
{
  source: String,            // e.g., 'yts'
  currentPage: Number,       // Resume from here
  totalPages: Number,        // Total pages available
  totalMoviesScraped: Number,
  newMoviesFound: Number,
  duplicatesSkipped: Number,
  status: String,            // running|paused|completed|error
  lastScrapedAt: Date,
  startedAt: Date,
  errors: [{ timestamp, message }],
  lastError: String,
  resumeFromPage: Number
}
```

## 🚀 Usage

### Basic Usage
```javascript
node index.js
```

### Console Output Example
```
✓ Connecting to database...
✅ Database connected successfully
✓ Scraping page 1...
Page 1: Found 30 movies (5 new, 25 duplicates)
✓ Progress: Page 1 complete. Total: 30 movies, 5 new
...
✅ Scraping completed successfully!
```

### Log Files
Log files are automatically created in `logs/scraper-2024-03-26.log` format.
Each file contains:
- Timestamp for every event
- Operation details
- Error messages with context
- Summary statistics

## 🔧 Configuration

### Environment Variables
```
MONGO_URI=mongodb://localhost:27017/torrents
```

### Adjustable Parameters (in yts_scrapper.js)
```javascript
BASE_URL = 'https://www.yts-official.top/browse-movies'
MAX_EMPTY_PAGES = 3  // Stop after 3 consecutive empty pages
PAGE_DELAY = 1000    // Milliseconds between page requests
```

## 📊 Workflow

### First Run
1. Connects to database
2. Fetches all existing movies from DB (to identify duplicates)
3. Scrapes all pages from the website
4. Separates new movies from duplicates
5. Inserts new movies with `isNew: true`
6. Updates existing movies with new seed/peer counts
7. Saves progress to ScrapingProgress collection

### Resume After Interruption
1. Connects to database
2. Loads last progress from ScrapingProgress
3. Resumes from `currentPage` + 1
4. Continues until completion
5. Updates progress after each page

### New Movies vs. Duplicates
- **New Movies**: Inserted with all fields, marked as `isNew: true`
- **Existing Movies**: Only seed/peer/timestamp fields updated
- **Duplicates in Same Run**: Tracked but not re-inserted

## 📈 Statistics Collected

After each run, you'll see:
```
Scraping Summary:
- pagesScraped: 45
- totalMoviesFound: 1,350
- newMoviesFound: 125
- duplicatesSkipped: 1,225
- dbInserted: 125
- dbUpdated: 1,225
- dbErrors: 0
- durationSeconds: 245.32
```

## ⚙️ Advanced: Scheduling (Optional)

To run scraper on a schedule (requires `npm install node-cron`):

```javascript
const ScraperScheduler = require('./utils/scraper-scheduler');
const scrapeYTS = require('./yts_scrapper');

const scheduler = new ScraperScheduler(scrapeYTS);

// Run daily at midnight
scheduler.scheduleDaily('0 0 * * *', 'Daily YTS Scrape');

// Or every 6 hours
scheduler.scheduleDaily('0 */6 * * *', 'Every 6 Hours Scrape');

// Get status
console.log(scheduler.getStatus());

// Stop when done
// scheduler.stop();
```

## 🐛 Error Handling

- **Connection Errors**: Saved to database with timestamp
- **Page Scrape Failures**: Retries with 5-second delay
- **Database Errors**: Individual movie failures don't stop the process
- **Timeout**: Automatic timeout handling for network requests

## 📝 Logs Location
All logs saved in: `/logs/scraper-YYYY-MM-DD.log`

View logs:
```bash
tail -f logs/scraper-2024-03-26.log
```

## 🔄 Resume Examples

### Example 1: Network Failure at Page 15
- Scraper stops at page 14
- Progress saved: `currentPage: 14`
- Next run resumes from page 15
- No data loss, no restart needed

### Example 2: Rate Limited at Page 30
- Scraper hits error, waits 5s, retries
- If limit persists, moves to next page
- Progress tracked in both ScrapingProgress and logs
- Can manually adjust resumeFromPage if needed

## 🎯 Next Steps (Optional Enhancements)

1. Add proxy rotation for better reliability
2. Add notification system (email/Slack)
3. Add API endpoint to check scraping status
4. Add filtering by quality/seeds/rating
5. Add comparison alerts for new high-seed releases

## 📚 Database Queries

### Find all new movies
```javascript
db.movies.find({ isNew: true })
```

### Sort by seeds
```javascript
db.movies.find().sort({ seeds: -1 }).limit(10)
```

### Movies added today
```javascript
db.movies.find({ firstScrapedAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } })
```

### Check scraping status
```javascript
db.scrapingprogresses.findOne({ source: 'yts' })
```

---

**Last Updated**: 2024-03-26
**Version**: 2.0 (Added: Resume, Progress, Logging, Seeds)
