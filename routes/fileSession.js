const express = require("express");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const router = express.Router();

// Configure file-based session store
const fileStoreOptions = {
  path: "./sessions",
  ttl: 86400, // 24 hours
  retries: 5,
  logFn: function () {},
};

// Create sessions directory if it doesn't exist
if (!fs.existsSync("./sessions")) {
  fs.mkdirSync("./sessions", { recursive: true });
}

// Sample users (in real app, this would be from database)
const users = [
  {
    id: 1,
    username: "admin",
    email: "admin@example.com",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
  },
  {
    id: 2,
    username: "user1",
    email: "user1@example.com",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
  },
];

// Login page
router.get("/", (req, res) => {
  if (req.session.userId) {
    return res.redirect("/file-session/dashboard");
  }
  res.render("fileSession/login", {
    title: "File Session Login",
    error: req.session.error || null,
  });
  delete req.session.error;
});

// Handle login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = users.find((u) => u.username === username);

    if (!user) {
      req.session.error = "Invalid username or password";
      return res.redirect("/file-session");
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      req.session.error = "Invalid username or password";
      return res.redirect("/file-session");
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.email = user.email;

    res.redirect("/file-session/dashboard");
  } catch (error) {
    req.session.error = "Login failed. Please try again.";
    res.redirect("/file-session");
  }
});

// Dashboard
router.get("/dashboard", (req, res) => {
  if (!req.session.userId) {
    return res.redirect("/file-session");
  }

  res.render("fileSession/dashboard", {
    title: "Dashboard - File Session",
    user: {
      id: req.session.userId,
      username: req.session.username,
      email: req.session.email,
    },
    sessionId: req.sessionID,
  });
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Session destruction error:", err);
    }
    res.redirect("/file-session");
  });
});

// Session info
router.get("/session-info", (req, res) => {
  res.json({
    sessionId: req.sessionID,
    userId: req.session.userId,
    username: req.session.username,
    email: req.session.email,
    cookie: req.session.cookie,
  });
});

module.exports = router;
