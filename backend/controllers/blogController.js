
const Blog = require("../models/Blog");

// CREATE BLOG
const createBlog = async (req, res) => {
    try {
        const { title, category, image, description, content } = req.body || {};

        if (!title || !category || !description || !content) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        const blog = await Blog.create({
            userId: req.user.id,
            title: title.trim(),
            category: category.trim(),
            image: image || "",
            description: description.trim(),
            content: content.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Blog created successfully!",
            blog
        });

    } catch (error) {
        console.error("Create blog error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create blog."
        });
    }
};

// GET ALL BLOGS
const getBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find()
            .populate("userId", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            blogs
        });

    } catch (error) {
        console.error("Get blogs error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch blogs."
        });
    }
};

// GET SINGLE BLOG
const getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("userId", "name");

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        return res.status(200).json({
            success: true,
            blog
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid blog ID."
        });
    }
};

// UPDATE BLOG
const updateBlog = async (req, res) => {
    try {
        const { title, category, image, description, content } = req.body || {};

        if (!title || !category || !description || !content) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        const blog = await Blog.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                title: title.trim(),
                category: category.trim(),
                image: image || "",
                description: description.trim(),
                content: content.trim()
            },
            { new: true, runValidators: true }
        );

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blog updated successfully!",
            blog
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Unable to update blog."
        });
    }
};

// DELETE BLOG
const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Blog deleted successfully."
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Unable to delete blog."
        });
    }
};

module.exports = {
    createBlog,
    getBlogs,
    getBlogById,
    updateBlog,
    deleteBlog
};
