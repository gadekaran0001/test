// models/ScrapingProgress.js
const mongoose = require('mongoose');

const ScrapingProgressSchema = new mongoose.Schema({
    source: { type: String, default: 'yts', unique: true }, // Track multiple sources
    currentPage: { type: Number, default: 1 },
    totalPages: { type: Number, default: 0 },
    totalMoviesScraped: { type: Number, default: 0 },
    newMoviesFound: { type: Number, default: 0 },
    duplicatesSkipped: { type: Number, default: 0 },
    status: { type: String, enum: ['running', 'paused', 'completed', 'error'], default: 'completed' },
    lastScrapedAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    errorLog: [{ timestamp: Date, message: String }],
    lastError: String,
    resumeFromPage: { type: Number, default: 1 }
}, { timestamps: true });

module.exports = mongoose.model('ScrapingProgress', ScrapingProgressSchema);
