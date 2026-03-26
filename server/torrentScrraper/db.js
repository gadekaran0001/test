const mongoose = require("mongoose");
const logger = require("./utils/logger");

exports.dbconnect = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI environment variable is not set");
        }

        const conn = await mongoose.connect(process.env.MONGO_URI, {
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });

        logger.success(`Connected to MongoDB at: ${conn.connection.host}`);
        return conn;
    } catch (err) {
        logger.error("Database connection failed", {
            error: err.message,
            mongoUri: process.env.MONGO_URI ? "Set" : "Not set"
        });
        throw err;
    }
};