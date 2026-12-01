
const express = require("express");
const router = express.Router();

const {
    createBlog,
    getBlogs,
    updateBlog,
    deleteBlog
} = require("../controllers/blogController");

const protect = require("../middleware/authMiddleware");

// CREATE BLOG
router.post("/create", protect, createBlog);

// GET ALL BLOGS
router.get("/", protect, getBlogs);

// UPDATE BLOG
router.put("/:id", protect, updateBlog);

// DELETE BLOG
router.delete("/:id", protect, deleteBlog);

module.exports = router;
