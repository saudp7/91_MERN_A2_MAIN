const express = require("express");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const Employee = require("../models/Employee");

const router = express.Router();

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "your-email@gmail.com",
    pass: process.env.EMAIL_PASS || "your-app-password",
  },
});

// Generate unique employee ID
const generateEmpId = async () => {
  const count = await Employee.countDocuments();
  return `EMP${String(count + 1).padStart(4, "0")}`;
};

// Generate random password
const generatePassword = () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let password = "";
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

// Admin login page
router.get("/", (req, res) => {
  if (req.session.adminLoggedIn) {
    return res.redirect("/admin/dashboard");
  }
  res.render("admin/login", {
    title: "Admin Login - ERP System",
    error: req.session.error || null,
  });
  delete req.session.error;
});

// Handle admin login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // Simple admin credentials (in real app, store in database)
  if (username === "admin" && password === "admin123") {
    req.session.adminLoggedIn = true;
    req.session.adminUsername = username;
    res.redirect("/admin/dashboard");
  } else {
    req.session.error = "Invalid admin credentials";
    res.redirect("/admin");
  }
});

// Admin dashboard
router.get("/dashboard", (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  res.render("admin/dashboard", {
    title: "Admin Dashboard - ERP System",
    adminUsername: req.session.adminUsername,
  });
});

// Employee list
router.get("/employees", async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.render("admin/employees", {
      title: "Employee Management",
      employees: employees,
    });
  } catch (error) {
    res.render("admin/employees", {
      title: "Employee Management",
      employees: [],
      error: "Error fetching employees",
    });
  }
});

// Add employee form
router.get("/employees/add", (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  res.render("admin/addEmployee", {
    title: "Add New Employee",
    error: req.session.error || null,
    formData: req.session.formData || {},
  });
  delete req.session.error;
  delete req.session.formData;
});

// Handle add employee
router.post("/employees/add", async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  try {
    const {
      firstName,
      lastName,
      email,
      department,
      position,
      basicSalary,
      allowances,
      deductions,
    } = req.body;

    // Generate employee ID and password
    const empId = await generateEmpId();
    const password = generatePassword();

    // Create employee
    const employee = new Employee({
      empId,
      firstName,
      lastName,
      email,
      password,
      department,
      position,
      basicSalary: parseFloat(basicSalary),
      allowances: parseFloat(allowances) || 0,
      deductions: parseFloat(deductions) || 0,
    });

    // Calculate net salary
    employee.calculateNetSalary();

    await employee.save();

    // Send email to employee
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER || "your-email@gmail.com",
        to: email,
        subject: "Welcome to ERP System - Your Login Credentials",
        html: `
          <h2>Welcome to ERP System!</h2>
          <p>Dear ${firstName} ${lastName},</p>
          <p>Your account has been created successfully. Here are your login credentials:</p>
          <ul>
            <li><strong>Employee ID:</strong> ${empId}</li>
            <li><strong>Password:</strong> ${password}</li>
            <li><strong>Department:</strong> ${department}</li>
            <li><strong>Position:</strong> ${position}</li>
            <li><strong>Basic Salary:</strong> $${basicSalary}</li>
            <li><strong>Net Salary:</strong> $${employee.netSalary}</li>
          </ul>
          <p>Please login to the employee portal and change your password.</p>
          <p>Best regards,<br>HR Department</p>
        `,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    res.redirect("/admin/employees");
  } catch (error) {
    req.session.error = "Error adding employee: " + error.message;
    req.session.formData = req.body;
    res.redirect("/admin/employees/add");
  }
});

// Edit employee form
router.get("/employees/edit/:id", async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.redirect("/admin/employees");
    }

    res.render("admin/editEmployee", {
      title: "Edit Employee",
      employee: employee,
      error: req.session.error || null,
    });
    delete req.session.error;
  } catch (error) {
    res.redirect("/admin/employees");
  }
});

// Handle edit employee
router.post("/employees/edit/:id", async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  try {
    const {
      firstName,
      lastName,
      email,
      department,
      position,
      basicSalary,
      allowances,
      deductions,
    } = req.body;

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.redirect("/admin/employees");
    }

    // Update employee data
    employee.firstName = firstName;
    employee.lastName = lastName;
    employee.email = email;
    employee.department = department;
    employee.position = position;
    employee.basicSalary = parseFloat(basicSalary);
    employee.allowances = parseFloat(allowances) || 0;
    employee.deductions = parseFloat(deductions) || 0;

    // Recalculate net salary
    employee.calculateNetSalary();

    await employee.save();
    res.redirect("/admin/employees");
  } catch (error) {
    req.session.error = "Error updating employee: " + error.message;
    res.redirect(`/admin/employees/edit/${req.params.id}`);
  }
});

// Delete employee
router.post("/employees/delete/:id", async (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect("/admin");
  }

  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.redirect("/admin/employees");
  } catch (error) {
    res.redirect("/admin/employees");
  }
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Session destruction error:", err);
    }
    res.redirect("/admin");
  });
});

module.exports = router;
