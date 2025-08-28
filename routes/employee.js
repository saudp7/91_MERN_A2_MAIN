const express = require("express");
const jwt = require("jsonwebtoken");
const Employee = require("../models/Employee");
const LeaveApplication = require("../models/LeaveApplication");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "your-jwt-secret-key";

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1] || req.cookies.token;

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: "Invalid token." });
  }
};

// Employee login page
router.get("/", (req, res) => {
  res.render("employee/login", {
    title: "Employee Login",
    error: req.session.error || null,
  });
  delete req.session.error;
});

// Handle employee login
router.post("/login", async (req, res) => {
  const { empId, password } = req.body;

  try {
    const employee = await Employee.findOne({ empId: empId });

    if (!employee) {
      req.session.error = "Invalid employee ID or password";
      return res.redirect("/employee");
    }

    const isValidPassword = await employee.comparePassword(password);

    if (!isValidPassword) {
      req.session.error = "Invalid employee ID or password";
      return res.redirect("/employee");
    }

    if (!employee.isActive) {
      req.session.error = "Your account is inactive. Please contact HR.";
      return res.redirect("/employee");
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        empId: employee.empId,
        employeeId: employee._id,
        name: `${employee.firstName} ${employee.lastName}`,
        department: employee.department,
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Set token in cookie
    res.cookie("token", token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });

    res.redirect("/employee/dashboard");
  } catch (error) {
    req.session.error = "Login failed. Please try again.";
    res.redirect("/employee");
  }
});

// Employee dashboard
router.get("/dashboard", verifyToken, async (req, res) => {
  try {
    const employee = await Employee.findOne({ empId: req.user.empId });

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.render("employee/dashboard", {
      title: "Employee Dashboard",
      employee: employee,
      user: req.user,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Employee profile page
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const employee = await Employee.findOne({ empId: req.user.empId });

    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    res.render("employee/profile", {
      title: "My Profile",
      employee: employee,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Leave application form
router.get("/leave", verifyToken, (req, res) => {
  res.render("employee/leaveForm", {
    title: "Apply for Leave",
    error: req.session.error || null,
    success: req.session.success || null,
    formData: req.session.formData || {},
  });
  delete req.session.error;
  delete req.session.success;
  delete req.session.formData;
});

// Handle leave application
router.post("/leave", verifyToken, async (req, res) => {
  try {
    const { startDate, endDate, reason } = req.body;

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      req.session.error = "End date must be after start date";
      req.session.formData = req.body;
      return res.redirect("/employee/leave");
    }

    if (start < new Date()) {
      req.session.error = "Start date cannot be in the past";
      req.session.formData = req.body;
      return res.redirect("/employee/leave");
    }

    // Create leave application
    const leaveApplication = new LeaveApplication({
      employeeId: req.user.empId,
      employeeName: req.user.name,
      startDate: start,
      endDate: end,
      reason: reason,
    });

    await leaveApplication.save();

    req.session.success = "Leave application submitted successfully";
    res.redirect("/employee/leave");
  } catch (error) {
    req.session.error = "Error submitting leave application";
    req.session.formData = req.body;
    res.redirect("/employee/leave");
  }
});

// Leave applications list
router.get("/leave/list", verifyToken, async (req, res) => {
  try {
    const leaveApplications = await LeaveApplication.find({
      employeeId: req.user.empId,
    }).sort({ appliedDate: -1 });

    res.render("employee/leaveList", {
      title: "My Leave Applications",
      leaveApplications: leaveApplications,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// Logout
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/employee");
});

module.exports = router;
