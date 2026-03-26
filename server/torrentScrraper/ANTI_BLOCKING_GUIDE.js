// ANTI-BLOCKING STRATEGY GUIDE

/**
 * ============================================
 * NEVER-BLOCK STRATEGY IMPLEMENTATION
 * ============================================
 * 
 * This scraper now includes comprehensive anti-blocking mechanisms
 * that prevent detection and blocking by website servers.
 */

// ============================================
// 1. ROTATING HEADERS & USER-AGENTS
// ============================================

/*
The scraper now rotates through 10+ realistic User-Agent strings from:
- Chrome (Windows, macOS, Linux)
- Firefox (Windows, Linux)
- Safari (macOS, iOS)
- Edge browsers

Each request gets a fresh, random User-Agent to avoid detection patterns.

Headers included:
✓ Accept: HTML, WebP, and standard formats
✓ Accept-Language: Multiple language preferences
✓ Accept-Encoding: gzip, deflate, brotli compression
✓ Sec-Fetch-*: Security headers for fetch requests
✓ Sec-Ch-Ua: ClientHints for version spoofing
✓ DNT: Do-Not-Track header
✓ Pragma & Cache-Control: Proper cache headers
✓ Keep-Alive: Connection pooling
*/

// ============================================
// 2. EXPONENTIAL BACKOFF RETRY LOGIC
// ============================================

/*
If a request fails:
- 1st retry: 1000ms delay
- 2nd retry: 2000ms delay  
- 3rd retry: 4000ms delay
- 4th retry: 8000ms delay
- 5th retry: 16000ms delay

+ Random jitter (±1000ms) added to avoid patterns

Detects and handles:
✓ 429 (Rate Limited) - Immediate backoff
✓ 403 (Forbidden) - Possible blocking, full retry
✓ 503 (Service Unavailable) - Backoff and retry
✓ Timeout errors - Exponential backoff
✓ Network errors - Retry with delay
*/

// ============================================
// 3. INTELLIGENT REQUEST DELAYS
// ============================================

/*
Between pages:
- Random delay: 1.5 - 4 seconds
- Varies each time to avoid timing patterns

During extraction:
- Database operations don't add artificial delays
- Natural network latency is preserved

Retry delays:
- Exponential backoff with jitter
- Maximum 5 retries per page
- Prevents aggressive hammering
*/

// ============================================
// 4. CONNECTION POOLING
// ============================================

/*
- Reuses HTTP connections (keep-alive)
- Max 100 concurrent sockets
- Proper connection management
- Reduces suspicious connection patterns
*/

// ============================================
// 5. REALISTIC BROWSER SIMULATION
// ============================================

/*
Sec-Fetch headers make it look like a real browser:
- Sec-Fetch-Dest: "document" (page navigation)
- Sec-Fetch-Mode: "navigate" (user navigation)
- Sec-Fetch-Site: "none" (first-party)
- Sec-Fetch-User: "?1" (user-initiated)

ClientHints headers:
- Sec-Ch-Ua: Version strings
- Sec-Ch-Ua-Mobile: Device type
- Sec-Ch-Ua-Platform: Operating system

Looks like a real user browsing, not a bot.
*/

// ============================================
// 6. ERROR HANDLING & LOGGING
// ============================================

/*
Every request is logged:
- Attempt number and retry history
- Response status codes
- Error messages
- Recovery actions
- Delay durations

Helps you understand what happened if blocking occurs.
*/

// ============================================
// USAGE & CONFIGURATION
// ============================================

/*
// In request-handler.js, adjust if needed:

const handler = new RequestHandler({
    maxRetries: 5,           // Number of retries (1-10)
    baseDelay: 1000,         // Base delay in ms
    minDelay: 800,           // Min delay between pages
    maxDelay: 3000,          // Max delay between pages
    timeout: 15000           // Request timeout in ms
});

// Current safe defaults:
- maxRetries: 5 (good balance)
- baseDelay: 1000ms (prevents most blocks)
- minDelay/maxDelay: 800-3000ms (human-like)
- timeout: 15s (website usually responds fast)
*/

// ============================================
// WHAT GETS ROTATED?
// ============================================

/*
1. User-Agent
   - Chrome, Firefox, Safari, Edge
   - Windows, macOS, Linux, iOS
   - Random on each request

2. Accept-Language
   - en-US, en-GB, en, en+other langs
   - Random on each request

3. Referer
   - Google, Bing, DuckDuckGo, YTS sites
   - Simulates search engine or direct visits

4. Request delays
   - 1.5-4 seconds between pages
   - Varies to prevent timing detection

All rotation is RANDOM and UNPREDICTABLE.
*/

// ============================================
// WHY THIS WORKS
// ============================================

/*
Most bot detectors look for:
1. ✓ Identical User-Agents - We rotate them
2. ✓ No browser headers - We include realistic ones
3. ✓ Same request patterns - We add randomness
4. ✓ Request speed - We slow down realistically
5. ✓ Blocking detection - We handle 403/429

Website sees multiple "different users" instead of
a script hammering their server.
*/

// ============================================
// IF YOU STILL GET BLOCKED
// ============================================

/*
1. Increase baseDelay: 2000 instead of 1000
2. Increase minDelay/maxDelay: 3000-8000 range
3. Reduce concurrent requests (already limited)
4. Add proxy rotation (setup required)

Check logs for:
- 403 Forbidden: Website actively blocking bots
- 429 Too Many Requests: Rate limit hit
- 503 Service Unavailable: Server overloaded

Contact website admin if needed.
*/

// ============================================
// PERFORMANCE IMPACT
// ============================================

/*
With delays:
- 50 pages takes ~3-5 minutes
- 100 pages takes ~6-10 minutes
- 500 pages takes ~30-50 minutes

Natural delays prevent blocks while maintaining
good performance. Better than 1 page/second
that gets you IP-banned permanently.
*/

// ============================================
// MONITORING
// ============================================

/*
Check terminal output for:
✓ Random User-Agents
✓ Variable delays between pages
✓ Retry attempts (if any)
✓ Backoff delays

In logs file:
✓ Full request history
✓ Headers used
✓ Response codes
✓ Error details
*/

module.exports = {
    info: 'See comments in this file for anti-blocking strategy details'
};
