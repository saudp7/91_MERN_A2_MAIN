const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'public/uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Validation rules
const validationRules = [
  body('username')
    .isLength({ min: 3 })
    .withMessage('Username must be at least 3 characters long')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    }),
  
  body('gender')
    .notEmpty()
    .withMessage('Please select a gender'),
  
  body('hobbies')
    .isArray({ min: 1 })
    .withMessage('Please select at least one hobby')
];

// Registration form
router.get('/', (req, res) => {
  res.render('registration/form', {
    title: 'User Registration',
    errors: [],
    formData: {}
  });
});

// Handle registration
router.post('/', upload.fields([
  { name: 'profilePic', maxCount: 1 },
  { name: 'otherPics', maxCount: 5 }
]), validationRules, (req, res) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.render('registration/form', {
      title: 'User Registration',
      errors: errors.array(),
      formData: req.body
    });
  }
  
  // Process form data
  const formData = {
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    gender: req.body.gender,
    hobbies: req.body.hobbies || [],
    profilePic: req.files.profilePic ? req.files.profilePic[0].filename : null,
    otherPics: req.files.otherPics ? req.files.otherPics.map(file => file.filename) : []
  };
  
  res.render('registration/success', {
    title: 'Registration Successful',
    data: formData
  });
});

// File download route
router.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, '../public/uploads', filename);
  
  if (fs.existsSync(filepath)) {
    res.download(filepath, filename);
  } else {
    res.status(404).send('File not found');
  }
});

module.exports = router;
