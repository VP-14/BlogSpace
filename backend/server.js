
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/mongodb");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authRoutes = require("./routes/authRoutes");
const blogRoutes = require("./routes/blogRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to BlogSpace Backend API!",
        status: "Server is running successfully"
    });
});

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "BlogSpace API is working!"
    });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`BlogSpace server running on http://localhost:${PORT}`);
    });
});
