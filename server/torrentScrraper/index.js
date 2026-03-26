require("dotenv").config();
const { dbconnect } = require("./db");
const scrapeYTS = require("./yts_scrapper");
const logger = require("./utils/logger");

async function main() {
    try {
        logger.info("🔌 Connecting to database...");
        await dbconnect();
        logger.success("✅ Database connected successfully");

        logger.info("📡 Initializing YTS scraper...");
        await scrapeYTS();

        logger.success("🎉 All scraping tasks completed!");
        process.exit(0);
    } catch (err) {
        logger.error("Fatal error in scraper", { error: err.message, stack: err.stack });
        process.exit(1);
    }
}

main();