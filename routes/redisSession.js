const express = require("express");
const session = require("express-session");
const RedisStore = require("connect-redis").default;
const redis = require("redis");
const bcrypt = require("bcryptjs");

const router = express.Router();

// Create Redis client
const redisClient = redis.createClient({
  host: "localhost",
  port: 6379,
  retry_strategy: (options) => {
    if (options.error && options.error.code === "ECONNREFUSED") {
      console.log("Redis server connection refused");
      return new Error("Redis server connection refused");
    }
    if (options.total_retry_time > 1000 * 60 * 60) {
      return new Error("Retry time exhausted");
    }
    if (options.attempt > 10) {
      return undefined;
    }
    return Math.min(options.attempt * 100, 3000);
  },
});

redisClient.on("error", (err) => {
  console.log("Redis Client Error:", err);
});

redisClient.on("connect", () => {
  console.log("Connected to Redis");
});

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
    return res.redirect("/redis-session/dashboard");
  }
  res.render("redisSession/login", {
    title: "Redis Session Login",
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
      return res.redirect("/redis-session");
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      req.session.error = "Invalid username or password";
      return res.redirect("/redis-session");
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.email = user.email;
    req.session.loginTime = new Date().toISOString();

    res.redirect("/redis-session/dashboard");
  } catch (error) {
    req.session.error = "Login failed. Please try again.";
    res.redirect("/redis-session");
  }
});

// Dashboard
router.get("/dashboard", (req, res) => {
  if (!req.session.userId) {
    return res.redirect("/redis-session");
  }

  res.render("redisSession/dashboard", {
    title: "Dashboard - Redis Session",
    user: {
      id: req.session.userId,
      username: req.session.username,
      email: req.session.email,
    },
    sessionId: req.sessionID,
    loginTime: req.session.loginTime,
  });
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Session destruction error:", err);
    }
    res.redirect("/redis-session");
  });
});

// Session info
router.get("/session-info", (req, res) => {
  res.json({
    sessionId: req.sessionID,
    userId: req.session.userId,
    username: req.session.username,
    email: req.session.email,
    loginTime: req.session.loginTime,
    cookie: req.session.cookie,
  });
});

// Redis info
router.get("/redis-info", async (req, res) => {
  try {
    const info = await redisClient.info();
    res.json({
      redisInfo: info,
      sessionId: req.sessionID,
    });
  } catch (error) {
    res.json({
      error: "Redis connection failed",
      message: error.message,
    });
  }
});

module.exports = router;
