// models/Movie.js
const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
    title: { type: String, required: true },
    year: Number,
    quality: String, // e.g., 720p, 1080p
    torrentUrl: { type: String, unique: true, sparse: true }, // Prevents duplicates
    magnet: String,
    seeds: { type: Number, default: 0 },
    peers: { type: Number, default: 0 },
    leeches: { type: Number, default: 0 },
    size: String,
    uploadDate: Date,
    rating: Number,
    isNewRelease: { type: Boolean, default: false }, // Track if newly added
    firstScrapedAt: { type: Date, default: Date.now },
    lastScrapedAt: { type: Date, default: Date.now },
    lastUpdatedAt: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Movie', MovieSchema);