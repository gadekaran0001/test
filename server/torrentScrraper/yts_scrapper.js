const axios = require('axios');
const cheerio = require('cheerio');
const Movie = require('./models/Movie');
const ScrapingProgress = require('./models/ScrapingProgress');
const logger = require('./utils/logger');
const requestHandler = require('./utils/request-handler');
const headersRotator = require('./utils/headers-rotator');

const BASE_URL = 'https://www.yts-official.top/browse-movies';
const SOURCE = 'yts';

async function getOldMovies() {
    try {
        const oldMovies = await Movie.find({})
            .select('torrentUrl')
            .lean();

        const oldUrls = new Set(oldMovies.map(m => m.torrentUrl));
        logger.info(`Found ${oldUrls.size} existing movies in database`);
        return oldUrls;
    } catch (err) {
        logger.error('Failed to fetch old movies', { error: err.message });
        return new Set();
    }
}


async function extractMovieData($, movieElement) {
    try {
        // 1. Get basic info from the browse page
        const title = $(movieElement).find('.browse-movie-title')?.text().trim() || '';
        let moviePageRelativeUrl = $(movieElement).find('a.browse-movie-link')?.attr('href') || '';
        const yearText = $(movieElement).find('.browse-movie-year')?.text().trim() || '';
        const ratingText = $(movieElement).find('.rating')?.text().trim() || '0';

        if (!title || !moviePageRelativeUrl) {
            return null;
        }

        // 2. Convert relative URL to absolute URL to fetch the detail page
        const moviePageUrl = moviePageRelativeUrl.startsWith('http')
            ? moviePageRelativeUrl
            : `https://www.yts-official.top${moviePageRelativeUrl}`;

        // 3. Fetch the individual movie page to get the REAL torrent links
        const response = await requestHandler.get(moviePageUrl);
        const $moviePage = cheerio.load(response.data);

        // --- UPDATED CODE STARTS HERE ---

        // 4. Extract ALL available qualities and magnet links
        const torrents = [];

        // On YTS clones, download options are usually inside .modal-torrent or similar containers
        $moviePage('.modal-torrent').each((i, el) => {
            const magnetLink = $moviePage(el).find('.magnet-download').attr('href');
            // Usually the first span is Quality (720p) and last is Size (1.2 GB)
            const qualityInfo = $moviePage(el).find('.quality-size').first().text().trim();
            const sizeInfo = $moviePage(el).find('.quality-size').last().text().trim();

            if (magnetLink) {
                torrents.push({
                    quality: qualityInfo || 'Unknown',
                    size: sizeInfo || 'Unknown',
                    url: magnetLink
                });
            }
        });

        // 5. Fallback logic if the specific modal structure isn't found
        if (torrents.length === 0) {
            const soloMagnet = $moviePage('.magnet-download').first().attr('href');
            const soloQuality = $moviePage('.tech-quality.selected').text().trim() || 'Unknown';
            let soloSize = 'Unknown';
            $moviePage('.tech-spec-element').each((i, el) => {
                if ($moviePage(el).find('.icon-folder').length > 0) {
                    soloSize = $moviePage(el).text().trim();
                }
            });

            if (soloMagnet) {
                torrents.push({ quality: soloQuality, size: soloSize, url: soloMagnet });
            }
        }

        // Identify the "Primary" one to keep your existing DB fields working
        const primary = torrents.length > 0 ? torrents[0] : { url: moviePageUrl, quality: 'Unknown', size: 'Unknown' };

        // --- UPDATED CODE ENDS HERE ---

        const seeds = 0;
        const peers = 0;
        const leeches = 0;
        const rating = parseFloat(ratingText.split('/')[0]) || 0;

        // Add a tiny artificial delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 500) + 500));

        return {
            title,
            torrentUrl: primary.url, // Keeping your original field
            allTorrents: torrents,   // Adding the full list of all qualities
            year: yearText ? parseInt(yearText) : new Date().getFullYear(),
            quality: primary.quality,
            seeds,
            peers,
            leeches,
            size: primary.size,
            rating,
            uploadDate: new Date(),
            isNew: false
        };
    } catch (err) {
        logger.warn(`Error extracting deep movie data for ${$(movieElement).find('.browse-movie-title').text()}`, { error: err.message });
        return null;
    }
}

async function scrapePage(page, oldUrls) {
    try {
        logger.info(`Scraping page ${page}...`);

        const url = `${BASE_URL}?page=${page}`;

        // Use request handler with anti-blocking strategy
        const response = await requestHandler.get(url);

        if (!response.data) {
            logger.warn(`Empty response body on page ${page}`);
            return { movies: [], pageHasContent: false };
        }

        const $ = cheerio.load(response.data);
        const movieElements = $('.browse-movie-wrap');

        if (movieElements.length === 0) {
            logger.warn(`No movies found on page ${page}`);
            return { movies: [], pageHasContent: false };
        }

        const movies = [];
        const newMovies = [];
        let skippedCount = 0;

        for (let i = 0; i < movieElements.length; i++) {
            const movieData = await extractMovieData($, movieElements[i]);

            if (!movieData) continue;

            if (oldUrls.has(movieData.torrentUrl)) {
                skippedCount++;
            } else {
                movieData.isNew = true;
                newMovies.push(movieData);
            }
            movies.push(movieData);
        }

        logger.info(`Page ${page}: Found ${movies.length} movies (${newMovies.length} new, ${skippedCount} duplicates)`);

        return { movies, newMovies, skippedCount, pageHasContent: true };
    } catch (err) {
        logger.error(`Failed to scrape page ${page}`, { error: err.message });
        throw err;
    }
}

async function saveMoviesToDB(newMovies, allMovies) {
    const stats = {
        inserted: 0,
        updated: 0,
        errors: 0
    };

    try {
        // First, add all new movies
        if (newMovies.length > 0) {
            logger.info(`Saving ${newMovies.length} new movies...`);

            for (const movie of newMovies) {
                try {
                    await Movie.findOneAndUpdate(
                        { torrentUrl: movie.torrentUrl },
                        { ...movie, isNew: true, firstScrapedAt: new Date() },
                        { upsert: true, new: true }
                    );
                    stats.inserted++;
                    logger.debug(`Saved new movie: ${movie.title}`);
                } catch (err) {
                    logger.warn(`Failed to save movie ${movie.title}`, { error: err.message });
                    stats.errors++;
                }
            }
        }

        // Then update existing movies with new seed/peer counts
        for (const movie of allMovies) {
            if (!newMovies.some(nm => nm.torrentUrl === movie.torrentUrl)) {
                try {
                    await Movie.updateOne(
                        { torrentUrl: movie.torrentUrl },
                        {
                            seeds: movie.seeds,
                            peers: movie.peers,
                            leeches: movie.leeches,
                            lastScrapedAt: new Date(),
                            lastSeen: new Date(),
                            isNew: false
                        }
                    );
                    stats.updated++;
                } catch (err) {
                    logger.warn(`Failed to update movie ${movie.title}`, { error: err.message });
                    stats.errors++;
                }
            }
        }

        logger.success(`Database sync complete: ${stats.inserted} inserted, ${stats.updated} updated, ${stats.errors} errors`);
        return stats;
    } catch (err) {
        logger.error('Database operation failed', { error: err.message });
        throw err;
    }
}

async function updateProgress(updates) {
    try {
        await ScrapingProgress.updateOne(
            { source: SOURCE },
            { $set: updates },
            { upsert: true }
        );
    } catch (err) {
        logger.error('Failed to update progress', { error: err.message });
    }
}

async function scrapeYTS() {
    let progress = null;
    const startTime = new Date();

    try {
        logger.info('='.repeat(60));
        logger.info('🚀 Starting YTS scraper');
        logger.info(`Started at: ${startTime.toISOString()}`);
        logger.success('🛡️  ANTI-BLOCKING STRATEGY ACTIVATED:');
        logger.info('   ✓ Rotating User-Agents (10+ real browsers)');
        logger.info('   ✓ Realistic browser headers');
        logger.info('   ✓ Random delays between requests (1.5-4s)');
        logger.info('   ✓ Exponential backoff retry logic (5 retries max)');
        logger.info('   ✓ Connection pooling & keep-alive');
        logger.info('   ✓ Rate limit detection & handling');
        logger.info('   ✓ DNT header + Referrer-Policy');
        logger.info('='.repeat(60));

        // Get or create progress record
        progress = await ScrapingProgress.findOne({ source: SOURCE }) || new ScrapingProgress({ source: SOURCE });

        const resumeFromPage = progress.currentPage || 1;
        logger.info(`Resuming from page: ${resumeFromPage}`);

        await updateProgress({
            status: 'running',
            startedAt: new Date(),
            totalMoviesScraped: 0,
            newMoviesFound: 0,
            duplicatesSkipped: 0
        });

        const oldUrls = await getOldMovies();
        let totalStats = {
            pagesScraped: 0,
            totalMoviesFound: 0,
            newMoviesFound: 0,
            duplicatesSkipped: 0,
            dbInserted: 0,
            dbUpdated: 0,
            dbErrors: 0
        };

        let currentPage = resumeFromPage;
        let continueScrapiing = true;
        let consecutiveEmptyPages = 0;
        const MAX_EMPTY_PAGES = 3; // Stop after 3 consecutive empty pages

        while (continueScrapiing) {
            try {
                const { movies, newMovies, skippedCount, pageHasContent } = await scrapePage(currentPage, oldUrls);

                if (!pageHasContent) {
                    consecutiveEmptyPages++;
                    if (consecutiveEmptyPages >= MAX_EMPTY_PAGES) {
                        logger.info(`Reached ${MAX_EMPTY_PAGES} consecutive empty pages. Stopping scrape.`);
                        break;
                    }
                } else {
                    consecutiveEmptyPages = 0;
                }

                totalStats.pagesScraped++;
                totalStats.totalMoviesFound += movies.length;
                totalStats.newMoviesFound += newMovies.length;
                totalStats.duplicatesSkipped += skippedCount;

                // Save to database
                const dbStats = await saveMoviesToDB(newMovies, movies);
                totalStats.dbInserted += dbStats.inserted;
                totalStats.dbUpdated += dbStats.updated;
                totalStats.dbErrors += dbStats.errors;

                // Add new URLs to oldUrls set to prevent duplicates within this run
                movies.forEach(m => oldUrls.add(m.torrentUrl));

                // Update progress
                await updateProgress({
                    currentPage: currentPage + 1,
                    totalMoviesScraped: totalStats.totalMoviesFound,
                    newMoviesFound: totalStats.newMoviesFound,
                    duplicatesSkipped: totalStats.duplicatesSkipped
                });

                logger.info(`Progress: Page ${currentPage} complete. Total: ${totalStats.totalMoviesFound} movies, ${totalStats.newMoviesFound} new`);

                currentPage++;

                // Smart delay to avoid blocking - uses random delay to mimic human behavior
                const nextPageDelay = headersRotator.getRandomDelay(1500, 4000);
                logger.debug(`Waiting ${nextPageDelay}ms before next page...`);
                await new Promise(resolve => setTimeout(resolve, nextPageDelay));

            } catch (pageErr) {
                logger.error(`Error on page ${currentPage}`, { error: pageErr.message });

                await updateProgress({
                    currentPage,
                    lastError: pageErr.message,
                    errors: [{
                        timestamp: new Date(),
                        message: pageErr.message
                    }]
                });

                // Exponential backoff with jitter before retrying
                const backoffDelay = headersRotator.getBackoffDelay(2, 2000);
                logger.warn(`Backoff: Waiting ${backoffDelay}ms before retry...`);
                await new Promise(resolve => setTimeout(resolve, backoffDelay));
            }
        }

        // Final update
        await updateProgress({
            status: 'completed',
            currentPage,
            totalPages: currentPage - 1,
            lastScrapedAt: new Date()
        });

        const endTime = new Date();
        const duration = ((endTime - startTime) / 1000).toFixed(2);

        logger.success('='.repeat(60));
        logger.success('✅ Scraping completed successfully!');
        logger.info('Scraping Summary:', {
            ...totalStats,
            durationSeconds: duration,
            timestamp: endTime.toISOString()
        });
        logger.info('='.repeat(60));

    } catch (err) {
        logger.error('❌ Scraping failed with critical error', { error: err.message, stack: err.stack });

        if (progress) {
            await updateProgress({
                status: 'error',
                lastError: err.message
            });
        }

        throw err;
    }
}

module.exports = scrapeYTS;