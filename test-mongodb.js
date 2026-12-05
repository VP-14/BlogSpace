
require("dotenv").config();
const mongoose = require("mongoose");

async function testConnection() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("SUCCESS: MongoDB Atlas connected!");
    } catch (error) {
        console.log("FAILED:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

testConnection();
