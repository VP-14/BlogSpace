# 🚀 BlogSpace – Full Stack Blogging Application

## 📌 About the Project

BlogSpace is a full-stack blogging web application developed as part of my web development internship. It provides users with a platform to create, manage, edit, and explore blog posts through a simple and responsive interface.

The application includes user authentication, database integration, and a personalized dashboard.

## ✨ Features

- User Registration
- Secure User Login
- JWT-Based Authentication
- Password Hashing
- Protected Routes
- Create Blog Posts
- View Blog Posts
- Edit Existing Blogs
- Delete Blog Posts
- Personalized User Dashboard
- User Profile
- Logout Functionality
- Search Blogs
- Category Filtering
- Responsive User Interface

## 🛠️ Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST API
- JSON Web Token (JWT)
- bcryptjs

**Database**
- MongoDB Atlas
- Mongoose

**Development Tools**
- Visual Studio Code
- Git
- GitHub
- Postman / PowerShell

## 📂 Project Structure

```text
BlogSpace/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
│
├── css/
│   └── style.css
│
├── js/
│   └── app.js
│
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── create-blog.html
├── blog-details.html
│
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/VP-14/BlogSpace.git
```

### 2. Navigate to the Project Folder

```bash
cd BlogSpace
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your own credentials. Never upload your `.env` file to GitHub.

### 5. Start the Backend Server

```bash
npm run dev
```

The backend server will run at:

`http://localhost:5000`

### 6. Open the Frontend

Open `index.html` using the VS Code Live Server extension.

## 🔐 Security Features

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected API routes require valid authentication.
- Sensitive configuration is stored in environment variables.

## 🎯 Project Objective

The main objective of BlogSpace is to gain practical experience in full-stack web development, including frontend design, backend development, REST API integration, database management, and authentication.

## 👩‍💻 Author

**Siya Nayak**

GitHub: https://github.com/VP-14

## 🔗 Project Repository

https://github.com/VP-14/BlogSpace

---

*Developed as part of a Full Stack Web Development Internship.*
