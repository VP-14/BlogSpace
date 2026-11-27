
/* =====================================
   BLOGSPACE - MAIN JAVASCRIPT
   Authentication, Blogs and Dashboard
===================================== */

// LocalStorage keys
const USERS_KEY = "blogspace_users";
const BLOGS_KEY = "blogspace_blogs";
const CURRENT_USER_KEY = "blogspace_current_user";

// Get stored data
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function getBlogs() {
    return JSON.parse(localStorage.getItem(BLOGS_KEY)) || [];
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
}

// Save data
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveBlogs(blogs) {
    localStorage.setItem(BLOGS_KEY, JSON.stringify(blogs));
}

function showMessage(elementId, message, success = false) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = message;
        element.style.color = success ? "#23834d" : "#d64a4a";
    }
}

// Generate a unique blog ID
function generateId() {
    return Date.now().toString() + Math.random().toString(36).slice(2);
}

// Escape text before displaying user-generated content
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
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

// Allow only safe image URLs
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

// =====================================
// 1. REGISTRATION
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {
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

        const users = getUsers();

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            showMessage("registerMessage", "This email is already registered.");
            return;
        }

        const newUser = {
            id: generateId(),
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);
        saveUsers(users);

        showMessage(
            "registerMessage",
            "Account created successfully! Redirecting to login...",
            true
        );

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1200);
    });
}

// =====================================
// 2. LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        const users = getUsers();

        const user = users.find(
            account => account.email === email &&
                       account.password === password
        );

        if (!user) {
            showMessage("loginMessage", "Incorrect email or password.");
            return;
        }

        localStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email
            })
        );

        showMessage("loginMessage", "Login successful! Redirecting...", true);

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 800);
    });
}

// Forgot password demo message
const forgotPassword = document.getElementById("forgotPassword");

if (forgotPassword) {
    forgotPassword.addEventListener("click", function(event) {
        event.preventDefault();

        alert("Password recovery is not available in this demo. Please register a new test account if needed.");
    });
}

// =====================================
// 3. AUTHENTICATION PROTECTION
// =====================================

const isDashboard = document.body.classList.contains("dashboard-page");
const isCreatePage = document.body.classList.contains("create-page");

const currentUser = getCurrentUser();

if ((isDashboard || isCreatePage) && !currentUser) {
    alert("Please log in to continue.");
    window.location.href = "login.html";
}

// =====================================
// 4. LOGOUT
// =====================================

const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {
    logoutButton.addEventListener("click", function() {
        localStorage.removeItem(CURRENT_USER_KEY);

        alert("You have been logged out successfully.");

        window.location.href = "index.html";
    });
}

// =====================================
// 5. CREATE AND EDIT BLOGS
// =====================================

const createBlogForm = document.getElementById("createBlogForm");

if (createBlogForm) {

    const titleInput = document.getElementById("blogTitle");
    const categoryInput = document.getElementById("blogCategory");
    const imageInput = document.getElementById("blogImage");
    const excerptInput = document.getElementById("blogExcerpt");
    const contentInput = document.getElementById("blogContent");

    const params = new URLSearchParams(window.location.search);
    const editId = params.get("edit");

    let existingBlog = null;

    if (editId) {
        const blogs = getBlogs();

        existingBlog = blogs.find(blog =>
            blog.id === editId &&
            blog.userId === currentUser?.id
        );

        if (existingBlog) {
            titleInput.value = existingBlog.title;
            categoryInput.value = existingBlog.category;
            imageInput.value = existingBlog.image;
            excerptInput.value = existingBlog.excerpt;
            contentInput.value = existingBlog.content;

            document.querySelector(".create-heading h1").innerHTML =
                'Edit your <span>story.</span>';
        } else {
            alert("Blog not found.");
            window.location.href = "dashboard.html";
        }
    }

    function saveBlog(status) {

        const title = titleInput.value.trim();
        const category = categoryInput.value;
        const image = imageInput.value.trim();
        const excerpt = excerptInput.value.trim();
        const content = contentInput.value.trim();

        if (!title || !category || !excerpt || !content) {
            showMessage(
                "createBlogMessage",
                "Please complete the title, category, description and content."
            );
            return;
        }

        if (image && !safeImageURL(image)) {
            showMessage(
                "createBlogMessage",
                "Please enter a valid HTTP or HTTPS image URL."
            );
            return;
        }

        const blogs = getBlogs();

        const blogData = {
            id: existingBlog ? existingBlog.id : generateId(),
            userId: currentUser.id,
            title: title,
            category: category,
            image: safeImageURL(image),
            excerpt: excerpt,
            content: content,
            status: status,
            updatedAt: new Date().toISOString(),
            createdAt: existingBlog
                ? existingBlog.createdAt
                : new Date().toISOString()
        };

        if (existingBlog) {

            const index = blogs.findIndex(blog =>
                blog.id === existingBlog.id &&
                blog.userId === currentUser.id
            );

            if (index !== -1) {
                blogs[index] = blogData;
            }

        } else {
            blogs.push(blogData);
        }

        saveBlogs(blogs);

        showMessage(
            "createBlogMessage",
            status === "published"
                ? "Blog published successfully!"
                : "Blog saved as draft!",
            true
        );

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 900);
    }

    // Publish blog
    createBlogForm.addEventListener("submit", function(event) {
        event.preventDefault();
        saveBlog("published");
    });

    // Save draft
    const saveDraftButton = document.getElementById("saveDraftBtn");

    if (saveDraftButton) {
        saveDraftButton.addEventListener("click", function() {
            saveBlog("draft");
        });
    }
}

// =====================================
// 6. DASHBOARD
// =====================================

if (isDashboard && currentUser) {

    const dashboardUser = document.getElementById("dashboardUser");
    const blogList = document.getElementById("blogList");
    const emptyBlogs = document.getElementById("emptyBlogs");

    if (dashboardUser) {
        dashboardUser.textContent = currentUser.name;
    }

    function renderDashboard() {

        const allBlogs = getBlogs();

        const myBlogs = allBlogs.filter(
            blog => blog.userId === currentUser.id
        );

        const published = myBlogs.filter(
            blog => blog.status === "published"
        );

        const drafts = myBlogs.filter(
            blog => blog.status === "draft"
        );

        document.getElementById("totalBlogs").textContent = myBlogs.length;
        document.getElementById("publishedBlogs").textContent = published.length;
        document.getElementById("draftBlogs").textContent = drafts.length;

        if (!blogList) return;

        if (myBlogs.length === 0) {
            blogList.innerHTML = "";
            blogList.hidden = true;
            emptyBlogs.hidden = false;
            return;
        }

        blogList.hidden = false;
        emptyBlogs.hidden = true;

        // Show newest blogs first
        myBlogs.sort((a, b) =>
            new Date(b.updatedAt) - new Date(a.updatedAt)
        );

        blogList.innerHTML = myBlogs.map(blog => {

            const image = safeImageURL(blog.image);

            const imageHTML = image
                ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(blog.title)}">`
                : `<div class="blog-placeholder">BlogSpace</div>`;

            return `
                <article class="dashboard-blog-card">

                    ${imageHTML}

                    <div class="blog-card-content">

                        <span class="blog-status ${blog.status === "published" ? "published" : "draft"}">
                            ${blog.status === "published" ? "Published" : "Draft"}
                        </span>

                        <small class="blog-category">
                            ${escapeHTML(blog.category)}
                        </small>

                        <h3>${escapeHTML(blog.title)}</h3>

                        <p>${escapeHTML(blog.excerpt)}</p>

                        <div class="blog-card-actions">

                            <button
                                class="edit-blog-btn"
                                data-id="${escapeHTML(blog.id)}"
                            >
                                Edit
                            </button>

                            <button
                                class="delete-blog-btn"
                                data-id="${escapeHTML(blog.id)}"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                </article>
            `;
        }).join("");

    }

    renderDashboard();

    // Edit and delete buttons
    if (blogList) {

        blogList.addEventListener("click", function(event) {

            const editButton = event.target.closest(".edit-blog-btn");
            const deleteButton = event.target.closest(".delete-blog-btn");

            if (editButton) {
                const id = editButton.dataset.id;

                window.location.href =
                    "create-blog.html?edit=" + encodeURIComponent(id);
            }

            if (deleteButton) {

                const id = deleteButton.dataset.id;

                const confirmed = confirm(
                    "Are you sure you want to delete this blog?"
                );

                if (!confirmed) return;

                const updatedBlogs = getBlogs().filter(blog =>
                    !(blog.id === id && blog.userId === currentUser.id)
                );

                saveBlogs(updatedBlogs);
                renderDashboard();
            }

        });
    }
}
