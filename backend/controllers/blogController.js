
const db = require("../config/database");

// CREATE BLOG
const createBlog = (req, res) => {
    const { title, category, image, description, content } = req.body;

    if (!title || !category || !description || !content) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required fields."
        });
    }

    const userId = req.user.id;

    db.run(
        `INSERT INTO blogs
        (userId, title, category, image, description, content)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            userId,
            title.trim(),
            category.trim(),
            image || "",
            description.trim(),
            content.trim()
        ],
        function (error) {
            if (error) {
                console.error("Create blog error:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to create blog."
                });
            }

            db.get(
                "SELECT * FROM blogs WHERE id = ?",
                [this.lastID],
                (fetchError, blog) => {
                    if (fetchError) {
                        return res.status(500).json({
                            success: false,
                            message: "Blog created, but unable to retrieve it."
                        });
                    }

                    return res.status(201).json({
                        success: true,
                        message: "Blog created successfully!",
                        blog
                    });
                }
            );
        }
    );
};

// GET ALL BLOGS
const getBlogs = (req, res) => {
    db.all(
        "SELECT * FROM blogs ORDER BY createdAt DESC",
        [],
        (error, blogs) => {
            if (error) {
                console.error("Get blogs error:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to fetch blogs."
                });
            }

            return res.status(200).json({
                success: true,
                blogs
            });
        }
    );
};

// UPDATE BLOG
const updateBlog = (req, res) => {
    const blogId = req.params.id;
    const userId = req.user.id;

    const { title, category, image, description, content } = req.body;

    if (!title || !category || !description || !content) {
        return res.status(400).json({
            success: false,
            message: "Please provide all required fields."
        });
    }

    db.run(
        `UPDATE blogs
         SET title = ?, category = ?, image = ?,
             description = ?, content = ?
         WHERE id = ? AND userId = ?`,
        [
            title.trim(),
            category.trim(),
            image || "",
            description.trim(),
            content.trim(),
            blogId,
            userId
        ],
        function (error) {
            if (error) {
                console.error("Update blog error:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to update blog."
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Blog not found."
                });
            }

            db.get(
                "SELECT * FROM blogs WHERE id = ?",
                [blogId],
                (fetchError, blog) => {
                    if (fetchError) {
                        return res.status(500).json({
                            success: false,
                            message: "Unable to retrieve updated blog."
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: "Blog updated successfully!",
                        blog
                    });
                }
            );
        }
    );
};

// DELETE BLOG
const deleteBlog = (req, res) => {
    const blogId = req.params.id;
    const userId = req.user.id;

    db.run(
        "DELETE FROM blogs WHERE id = ? AND userId = ?",
        [blogId, userId],
        function (error) {
            if (error) {
                console.error("Delete blog error:", error.message);
                return res.status(500).json({
                    success: false,
                    message: "Unable to delete blog."
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Blog not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Blog deleted successfully."
            });
        }
    );
};

module.exports = {
    createBlog,
    getBlogs,
    updateBlog,
    deleteBlog
};
