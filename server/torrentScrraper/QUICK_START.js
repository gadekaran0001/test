#!/usr/bin/env node

/**
 * QUICK START - NEVER-BLOCK STRATEGY
 * 
 * This file shows you everything you need to know
 * about the anti-blocking features in 2 minutes.
 */

console.log(`

╔════════════════════════════════════════════════════════════════╗
║         🛡️  NEVER-BLOCK STRATEGY - QUICK START                ║
╚════════════════════════════════════════════════════════════════╝

✅ WHAT'S ACTIVATED (Automatic, no setup needed):

  1. 🔀 Rotating User-Agents
     → 10+ real browsers (Chrome, Firefox, Safari, Edge)
     → Different on every request

  2. 📋 Realistic Headers
     → Security headers (Sec-Fetch-*, Sec-Ch-UA)
     → Cache-Control, DNT, etc.
     → Looks like real user browser

  3. ⏱️  Smart Delays
     → 1.5-4 seconds between pages (random)
     → Exponential backoff on errors
     → Prevents suspicious patterns

  4. 🔄 Retry Logic
     → 5 attempts per page
     → Handles 429 (rate limit)
     → Handles 403 (forbidden)
     → Handles 503 (unavailable)

  5. 🔗 Connection Pooling
     → Reuses connections
     → Proper keep-alive
     → Natural behavior

  6. 📝 Full Logging
     → See what's happening
     → Debug if blocked
     → Track all attempts

═════════════════════════════════════════════════════════════════

⚡ USAGE (Just run it):

  node index.js

  That's it! Everything is automatic.

═════════════════════════════════════════════════════════════════

🎛️  CONFIGURATION (If needed):

  File: config/scraper-config.js

  Change request delays:
    request: {
      minDelayBetweenPages: 1500,  // 1.5 seconds minimum
      maxDelayBetweenPages: 4000   // 4 seconds maximum
    }

  Use preset:
    Conservative (Safest)
    Balanced (Default)
    Aggressive (Faster)
    LightningFast (Risky)

═════════════════════════════════════════════════════════════════

📊 WHAT YOU'LL SEE:

  Console output:
    🛡️  ANTI-BLOCKING STRATEGY ACTIVATED:
       ✓ Rotating User-Agents (10+ real browsers)
       ✓ Realistic browser headers
       ✓ Random delays between requests (1.5-4s)
       ✓ Exponential backoff retry logic (5 retries max)
       ✓ Connection pooling & keep-alive
       ✓ Rate limit detection & handling
       ✓ DNT header + Referrer-Policy

  Logs file:
    logs/scraper-2024-03-26.log (auto-created)

═════════════════════════════════════════════════════════════════

🔧 NEW FILES ADDED:

  utils/
    ├── headers-rotator.js      (Rotating User-Agents & headers)
    └── request-handler.js      (Smart retry & delay logic)

  config/
    └── scraper-config.js       (Configuration & presets)

  Documentation:
    ├── NEVER_BLOCK_SETUP.md    (Full technical details)
    ├── ANTI_BLOCKING_GUIDE.js  (Feature explanations)
    └── QUICK_START.js          (This file)

═════════════════════════════════════════════════════════════════

⚙️  HOW IT WORKS (Simple Version):

  Before Request:
    → Get random User-Agent
    → Get random Referer
    → Get random Accept-Language
    → Prepare realistic headers

  During Request:
    → Make HTTP GET
    → Check for blocking (429, 403, 503)
    → If error, wait and retry (up to 5 times)

  Between Pages:
    → Wait 1.5-4 seconds (random)
    → This prevents hammering

  Result:
    → Website sees "different users"
    → Not detected as bot
    → Won't get IP-banned

═════════════════════════════════════════════════════════════════

📈 EXPECTED PERFORMANCE:

  Conservative Mode:  50 pages ~ 5-7 minutes
  Balanced Mode:      50 pages ~ 3-5 minutes
  Aggressive Mode:    50 pages ~ 2-3 minutes

  More delays = Safer
  Fewer delays = Faster but riskier

═════════════════════════════════════════════════════════════════

❓ TROUBLESHOOTING:

  Q: Getting 403 Forbidden?
  A: Use Conservative preset
     config/scraper-config.js → presets.conservative

  Q: Getting 429 Rate Limited?
  A: Increase delays
     minDelayBetweenPages: 5000
     maxDelayBetweenPages: 10000

  Q: Timeout errors?
  A: Increase timeout
     timeout: 20000 (20 seconds)

  Q: Want to go faster?
  A: Use Aggressive preset (if conservative works)

═════════════════════════════════════════════════════════════════

🎯 KEY POINTS:

  ✓ It's automatic - just run node index.js
  ✓ No setup needed - works out of the box
  ✓ Highly configurable - adjust delays if needed
  ✓ Safe by default - conservative settings
  ✓ Full logging - see what's happening
  ✓ Smart retry - handles failures gracefully

═════════════════════════════════════════════════════════════════

📚 DOCUMENTATION:

  NEVER_BLOCK_SETUP.md    → Complete technical guide
  ANTI_BLOCKING_GUIDE.js  → Detailed feature explanations
  config/scraper-config.js → All configuration options
  utils/headers-rotator.js → User-Agent rotation code
  utils/request-handler.js → Retry & delay logic

═════════════════════════════════════════════════════════════════

🚀 READY TO GO:

  npm install (if needed)
  node index.js

  Monitor output and logs!

╚════════════════════════════════════════════════════════════════╝

`);

module.exports = {
    message: 'Run: node index.js to start scraping',
    docs: {
        setup: './NEVER_BLOCK_SETUP.md',
        guide: './ANTI_BLOCKING_GUIDE.js',
        config: './config/scraper-config.js'
    }
};
