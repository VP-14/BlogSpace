
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        console.log("MongoDB URI loaded:", Boolean(process.env.MONGODB_URI));
        console.log("MongoDB username:", process.env.MONGODB_URI?.split("://")[1]?.split(":")[0]);

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected successfully!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
