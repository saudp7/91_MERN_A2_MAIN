const express = require("express");
const path = require("path");
const session = require("express-session");
const RedisStore = require("connect-redis").default;
const redis = require("redis");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(cors());

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Session configuration
app.use(
  session({
    secret: "your-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
  })
);

// Routes
app.use("/registration", require("./routes/registration"));
app.use("/file-session", require("./routes/fileSession"));
app.use("/redis-session", require("./routes/redisSession"));
app.use("/admin", require("./routes/admin"));
app.use("/employee", require("./routes/employee"));
app.use("/api", require("./routes/api"));
app.use("/shop", require("./routes/shop"));

// Home route
app.get("/", (req, res) => {
  res.render("index", { title: "Assignment 2 - Express Applications" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
