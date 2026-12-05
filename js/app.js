/* =====================================
   BLOGSPACE - MAIN JAVASCRIPT
   FULL MONGODB BACKEND INTEGRATION
===================================== */

const API_URL = "http://localhost:5000";

const CURRENT_USER_KEY = "blogspace_current_user";
const TOKEN_KEY = "blogspace_token";

// =====================================
// 1. HELPER FUNCTIONS
// =====================================

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    } catch (error) {
        console.error("Unable to read saved user:", error);
        return null;
    }
}

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function showMessage(elementId, message, success = false) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = message;
        element.style.color = success ? "#23834d" : "#d64a4a";
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function safeImageURL(value) {
    try {
        const url = new URL(value);

        if (url.protocol === "https:" || url.protocol === "http:") {
            return url.href;
        }
    } catch (error) {
        return "";
    }

    return "";
}

function getBlogId(blog) {
    return String(blog._id || blog.id || "");
}

function getBlogOwnerId(blog) {
    const owner = blog.userId || blog.authorId || blog.owner;

    if (owner && typeof owner === "object") {
        return String(owner._id || owner.id || "");
    }

    return String(owner || "");
}

// =====================================
// 2. USER REGISTRATION
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("terms").checked;

        if (!name || !email || !password || !confirmPassword) {
            showMessage("registerMessage", "Please fill in all fields.");
            return;
        }

        if (password.length < 8) {
            showMessage("registerMessage", "Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("registerMessage", "Passwords do not match.");
            return;
        }

        if (!terms) {
            showMessage("registerMessage", "Please accept the terms and conditions.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage("registerMessage", data.message || "Registration failed.");
                return;
            }

            showMessage(
                "registerMessage",
                "Account created successfully! Redirecting...",
                true
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            console.error("Registration error:", error);
            showMessage("registerMessage", "Unable to connect to the server.");
        }
    });
}

// =====================================
// 3. USER LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage("loginMessage", data.message || "Login failed.");
                return;
            }

            localStorage.setItem(TOKEN_KEY, data.token);

            localStorage.setItem(
                CURRENT_USER_KEY,
                JSON.stringify(data.user)
            );

            showMessage("loginMessage", "Login successful! Redirecting...", true);

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 800);

        } catch (error) {
            console.error("Login error:", error);
            showMessage("loginMessage", "Unable to connect to the server.");
        }
    });
}

// =====================================
// 4. FORGOT PASSWORD
// =====================================

const forgotPassword = document.getElementById("forgotPassword");

if (forgotPassword) {
    forgotPassword.addEventListener("click", function(event) {
        event.preventDefault();
        alert("Password recovery is not available yet.");
    });
}

// =====================================
// 5. AUTHENTICATION PROTECTION
// =====================================

const isDashboard = document.body.classList.contains("dashboard-page");
const isCreatePage = document.body.classList.contains("create-page");

const currentUser = getCurrentUser();

if ((isDashboard || isCreatePage) && (!currentUser || !getToken())) {
    alert("Please log in to continue.");
    window.location.href = "login.html";
}

// =====================================
// 6. LOGOUT
// =====================================

const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {
    logoutButton.addEventListener("click", function() {
        localStorage.removeItem(CURRENT_USER_KEY);
        localStorage.removeItem(TOKEN_KEY);

        alert("You have been logged out successfully.");

        window.location.href = "index.html";
    });
}

// =====================================
// 7. CREATE BLOG USING BACKEND API
// =====================================

const createBlogForm = document.getElementById("createBlogForm");

if (createBlogForm) {
    const titleInput = document.getElementById("blogTitle");
    const categoryInput = document.getElementById("blogCategory");
    const imageInput = document.getElementById("blogImage");
    const excerptInput = document.getElementById("blogExcerpt");
    const contentInput = document.getElementById("blogContent");

    async function saveBlog() {
        const title = titleInput.value.trim();
        const category = categoryInput.value;
        const image = imageInput.value.trim();
        const description = excerptInput.value.trim();
        const content = contentInput.value.trim();

        if (!title || !category || !description || !content) {
            showMessage(
                "createBlogMessage",
                "Please complete all required fields."
            );
            return;
        }

        if (image && !safeImageURL(image)) {
            showMessage(
                "createBlogMessage",
                "Please enter a valid image URL."
            );
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/blogs/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    title,
                    category,
                    image: safeImageURL(image),
                    description,
                    content
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showMessage(
                    "createBlogMessage",
                    data.message || "Unable to create blog."
                );
                return;
            }

            showMessage(
                "createBlogMessage",
                "Blog created successfully!",
                true
            );

            createBlogForm.reset();

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);

        } catch (error) {
            console.error("Create blog error:", error);

            showMessage(
                "createBlogMessage",
                "Unable to connect to the backend server."
            );
        }
    }

    createBlogForm.addEventListener("submit", function(event) {
        event.preventDefault();
        saveBlog();
    });

    const saveDraftButton = document.getElementById("saveDraftBtn");

    if (saveDraftButton) {
        saveDraftButton.addEventListener("click", function() {
            showMessage(
                "createBlogMessage",
                "Draft saving is not available yet."
            );
        });
    }
}

// =====================================
// 8. BLOG DETAILS PAGE
// =====================================

const blogDetailsPage = document.getElementById("blogDetails");

if (blogDetailsPage) {
    async function loadBlogDetails() {
        const params = new URLSearchParams(window.location.search);
        const blogId = params.get("id");

        if (!blogId) {
            blogDetailsPage.innerHTML =
                "<p>Blog not found. No blog ID was provided.</p>";
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/api/blogs/${encodeURIComponent(blogId)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load this blog.");
            }

            // Supports { blog: {...} } or a direct blog object.
            const blog = data.blog || data;

            if (!blog || !(blog._id || blog.id)) {
                throw new Error("The requested blog could not be found.");
            }

            const image = safeImageURL(blog.image);

            const author = blog.userId && typeof blog.userId === "object"
                ? (blog.userId.name || "BlogSpace author")
                : (blog.authorName || blog.author || "BlogSpace author");

            blogDetailsPage.innerHTML = `
                <article class="blog-details-content">

                    ${image
                        ? `<img
                            class="blog-details-image"
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(blog.title || "Blog image")}">`
                        : ""
                    }

                    <small class="blog-category">
                        ${escapeHTML(blog.category || "General")}
                    </small>

                    <h1>${escapeHTML(blog.title || "Untitled blog")}</h1>

                    <p class="blog-details-author">
                        By ${escapeHTML(author)}
                    </p>

                    ${blog.description
                        ? `<p class="blog-details-excerpt">
                            ${escapeHTML(blog.description)}
                           </p>`
                        : ""
                    }

                    <div class="blog-details-body">
                        ${escapeHTML(blog.content || "").replace(/\r?\n/g, "<br>")}
                    </div>

                    <a href="dashboard.html" class="back-to-dashboard">
                        ← Back to Dashboard
                    </a>

                </article>
            `;

        } catch (error) {
            console.error("Blog details error:", error);

            blogDetailsPage.innerHTML = `
                <p>${escapeHTML(error.message || "Unable to load this blog.")}</p>
                <a href="dashboard.html">Back to Dashboard</a>
            `;
        }
    }

    loadBlogDetails();
}

// =====================================
// 9. DASHBOARD - DISPLAY, EDIT, DELETE
// =====================================

if (isDashboard && currentUser) {
    const dashboardUser = document.getElementById("dashboardUser");
    const blogList = document.getElementById("blogList");
    const emptyBlogs = document.getElementById("emptyBlogs");

    // Search and category filter controls
    const searchInput = document.getElementById("searchBlogs");
    const categoryFilter = document.getElementById("categoryFilter");
    const clearFiltersButton = document.getElementById("clearFilters");

    let allMyBlogs = [];

    if (dashboardUser) {
        dashboardUser.textContent = currentUser.name;
    }

    async function renderDashboard() {
        try {
            const response = await fetch(`${API_URL}/api/blogs`, {
                headers: {
                    "Authorization": `Bearer ${getToken()}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load blogs.");
            }

            // Support different user ID field names.
            const loggedInUserId = String(
                currentUser._id ||
                currentUser.id ||
                currentUser.userId ||
                ""
            );

            // Display only the logged-in user's blogs.
            allMyBlogs = (data.blogs || []).filter(
                blog => getBlogOwnerId(blog) === loggedInUserId
            );

            // Update dashboard statistics.
            const total = document.getElementById("totalBlogs");
            const published = document.getElementById("publishedBlogs");
            const drafts = document.getElementById("draftBlogs");

            if (total) total.textContent = allMyBlogs.length;
            if (published) published.textContent = allMyBlogs.length;
            if (drafts) drafts.textContent = 0;

            displayFilteredBlogs();

        } catch (error) {
            console.error("Dashboard error:", error);

            if (blogList) {
                blogList.hidden = false;
                blogList.innerHTML =
                    "<p>Unable to load blogs. Please refresh.</p>";
            }
        }
    }

    // Search and category filtering.
    function displayFilteredBlogs() {
        if (!blogList) return;

        const searchText = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value.trim().toLowerCase()
            : "";

        const filteredBlogs = allMyBlogs.filter(blog => {
            const searchableText = [
                blog.title,
                blog.description,
                blog.content
            ]
                .map(value => String(value || "").toLowerCase())
                .join(" ");

            const matchesSearch = searchableText.includes(searchText);

            const matchesCategory = !selectedCategory ||
                String(blog.category || "").trim().toLowerCase() === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        // No matching blogs.
        if (filteredBlogs.length === 0) {
            blogList.innerHTML = "";
            blogList.hidden = true;

            if (emptyBlogs) {
                emptyBlogs.hidden = false;

                const heading = emptyBlogs.querySelector("h3");
                const message = emptyBlogs.querySelector("p");

                if (allMyBlogs.length === 0) {
                    if (heading) {
                        heading.textContent = "No blogs yet!";
                    }

                    if (message) {
                        message.textContent =
                            "Start your writing journey by creating your first blog.";
                    }
                } else {
                    if (heading) {
                        heading.textContent = "No matching blogs found!";
                    }

                    if (message) {
                        message.textContent =
                            "Try another search term or choose a different category.";
                    }
                }
            }

            return;
        }

        blogList.hidden = false;

        if (emptyBlogs) {
            emptyBlogs.hidden = true;
        }

        // Display blog cards.
        blogList.innerHTML = filteredBlogs.map(blog => {
            const image = safeImageURL(blog.image);
            const blogId = getBlogId(blog);

            const imageHTML = image
                ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(blog.title)}">`
                : `<div class="blog-placeholder">BlogSpace</div>`;

            return `
                <article class="dashboard-blog-card">

                    ${imageHTML}

                    <div class="blog-card-content">

                        <span class="blog-status published">
                            Published
                        </span>

                        <small class="blog-category">
                            ${escapeHTML(blog.category)}
                        </small>

                        <h3>${escapeHTML(blog.title)}</h3>

                        <p>${escapeHTML(blog.description)}</p>

                        <div class="blog-card-actions">

                            <a href="blog-details.html?id=${encodeURIComponent(blogId)}">
                                Read More →
                            </a>

                            <button
                                class="edit-blog-btn"
                                data-id="${escapeHTML(blogId)}">
                                Edit
                            </button>

                            <button
                                class="delete-blog-btn"
                                data-id="${escapeHTML(blogId)}">
                                Delete
                            </button>

                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    // Live search.
    if (searchInput) {
        searchInput.addEventListener("input", displayFilteredBlogs);
    }

    // Category filter.
    if (categoryFilter) {
        categoryFilter.addEventListener("change", displayFilteredBlogs);
    }

    // Clear all filters.
    if (clearFiltersButton) {
        clearFiltersButton.addEventListener("click", function() {
            if (searchInput) searchInput.value = "";
            if (categoryFilter) categoryFilter.value = "";

            displayFilteredBlogs();
        });
    }

    renderDashboard();

    // =====================================
    // 10. EDIT AND DELETE BLOGS
    // =====================================

    if (blogList) {
        blogList.addEventListener("click", async function(event) {

            const editButton = event.target.closest(".edit-blog-btn");
            const deleteButton = event.target.closest(".delete-blog-btn");

            // EDIT BLOG
            if (editButton) {
                const blogId = editButton.dataset.id;

                try {
                    const response = await fetch(`${API_URL}/api/blogs`, {
                        headers: {
                            "Authorization": `Bearer ${getToken()}`
                        }
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Unable to load blog."
                        );
                    }

                    const blog = (data.blogs || []).find(
                        item => getBlogId(item) === String(blogId)
                    );

                    if (!blog) {
                        alert("Blog not found.");
                        return;
                    }

                    const title = prompt(
                        "Enter blog title:",
                        blog.title
                    );

                    if (title === null) return;

                    const category = prompt(
                        "Enter category:",
                        blog.category
                    );

                    if (category === null) return;

                    const description = prompt(
                        "Enter description:",
                        blog.description
                    );

                    if (description === null) return;

                    const content = prompt(
                        "Enter blog content:",
                        blog.content
                    );

                    if (content === null) return;

                    const image = prompt(
                        "Enter image URL:",
                        blog.image || ""
                    );

                    if (image === null) return;

                    if (
                        !title.trim() ||
                        !category.trim() ||
                        !description.trim() ||
                        !content.trim()
                    ) {
                        alert("All required fields must be filled.");
                        return;
                    }

                    if (image.trim() && !safeImageURL(image.trim())) {
                        alert("Please enter a valid image URL.");
                        return;
                    }

                    const updateResponse = await fetch(
                        `${API_URL}/api/blogs/${encodeURIComponent(blogId)}`,
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${getToken()}`
                            },

                            body: JSON.stringify({
                                title: title.trim(),
                                category: category.trim(),
                                description: description.trim(),
                                content: content.trim(),
                                image: safeImageURL(image.trim())
                            })
                        }
                    );

                    const updateData = await updateResponse.json();

                    if (!updateResponse.ok) {
                        alert(
                            updateData.message || "Unable to update blog."
                        );
                        return;
                    }

                    alert("Blog updated successfully!");

                    await renderDashboard();

                } catch (error) {
                    console.error("Edit error:", error);
                    alert("Unable to update blog.");
                }
            }
                        // DELETE BLOG
            if (deleteButton) {
                const blogId = deleteButton.dataset.id;

                if (!confirm("Are you sure you want to delete this blog?")) {
                    return;
                }

                try {
                    const response = await fetch(
                        `${API_URL}/api/blogs/${encodeURIComponent(blogId)}`,
                        {
                            method: "DELETE",

                            headers: {
                                "Authorization": `Bearer ${getToken()}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        alert(
                            data.message || "Unable to delete blog."
                        );
                        return;
                    }

                    alert("Blog deleted successfully!");

                    await renderDashboard();

                } catch (error) {
                    console.error("Delete error:", error);
                    alert("Unable to delete blog.");
                }
            }
        });
    }
}

// Load Logged-in User Profile
function loadUserProfile() {
    const currentUser = getCurrentUser();

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const name = currentUser.name || currentUser.fullName || "User";
    const email = currentUser.email || "";

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileAvatar = document.getElementById("profileAvatar");
    const dashboardUser = document.getElementById("dashboardUser");

    if (profileName) profileName.textContent = name;
    if (profileEmail) profileEmail.textContent = email;

    if (profileAvatar) {
        profileAvatar.textContent = name.charAt(0).toUpperCase();
    }

    if (dashboardUser) {
        dashboardUser.textContent = name.split(" ")[0] + "!";
    }
}

// Run only on the dashboard
if (document.querySelector(".dashboard-page")) {
    loadUserProfile();
}
