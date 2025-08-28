# Assignment 2 - Express Applications

This project contains 7 different Express applications demonstrating various web development concepts.

## Features

### 1. User Registration Form

- Complete registration form with file uploads
- Form validation using express-validator
- File upload handling with multer
- Data display in tabular format
- File download functionality

### 2. File Session Login

- Express login application with file-based session store
- User authentication with bcrypt
- Session management and dashboard

### 3. Redis Session Login

- Express login application with Redis session store
- Enhanced session management
- Redis connection handling

### 4. Admin ERP Panel

- Complete admin panel for employee management
- CRUD operations for employees
- Salary calculation with allowances and deductions
- Email notifications using nodemailer
- Password encryption with bcrypt
- Session-based authentication

### 5. Employee Site (JWT)

- Employee portal with JWT authentication
- Employee profile display
- Leave application system
- JWT token management
- Secure authentication

### 6. API Integration Utility

- Weather API integration
- Random quote API integration
- Frontend and backend API calls
- Error handling and fallback data

### 7. Shopping Cart System

- Complete e-commerce system
- Admin panel for category and product management
- User shopping interface
- Cart functionality
- Two-level category system

## Installation

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
# Create .env file with:
PORT=3000
JWT_SECRET=your-jwt-secret-key-here
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
MONGODB_URI=mongodb://localhost:27017/assignment2
```

3. Start the server:

```bash
npm start
```

## Usage

1. **Registration Form**: `/registration`

   - Complete form with file uploads
   - Validation and error handling
   - File download functionality

2. **File Session Login**: `/file-session`

   - Username: admin, Password: password
   - Username: user1, Password: password

3. **Redis Session Login**: `/redis-session`

   - Same credentials as file session
   - Requires Redis server running

4. **Admin ERP Panel**: `/admin`

   - Username: admin, Password: admin123
   - Employee management with email notifications

5. **Employee Site**: `/employee`

   - Use employee credentials created in admin panel
   - JWT-based authentication

6. **API Integration**: `/api`

   - Weather and quote API integration
   - Frontend and backend examples

7. **Shopping Cart**: `/shop`
   - Admin: Username: admin, Password: admin123
   - User shopping interface

## Technologies Used

- **Backend**: Express.js, Node.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT, bcrypt, express-session
- **File Handling**: Multer
- **Validation**: express-validator
- **Email**: Nodemailer
- **Session Stores**: File-based, Redis
- **Frontend**: EJS templates, HTML, CSS, JavaScript
- **APIs**: OpenWeatherMap, Quotable.io

## Project Structure

```
├── app.js                 # Main application file
├── package.json           # Dependencies and scripts
├── models/               # Database models
│   ├── Employee.js
│   ├── LeaveApplication.js
│   ├── Category.js
│   ├── Product.js
│   └── Cart.js
├── routes/               # Route handlers
│   ├── registration.js
│   ├── fileSession.js
│   ├── redisSession.js
│   ├── admin.js
│   ├── employee.js
│   ├── api.js
│   └── shop.js
├── views/               # EJS templates
│   ├── index.ejs
│   ├── registration/
│   ├── fileSession/
│   ├── redisSession/
│   ├── admin/
│   ├── employee/
│   ├── api/
│   └── shop/
└── public/              # Static files
    └── uploads/         # File uploads
```

## Demo Credentials

### File/Redis Session Login

- Username: `admin`, Password: `password`
- Username: `user1`, Password: `password`

### Admin ERP Panel

- Username: `admin`, Password: `admin123`

### Shopping Cart Admin

- Username: `admin`, Password: `admin123`

### Employee Login

- Use employee credentials created in Admin ERP Panel

## Features Demonstrated

- ✅ Form validation and error handling
- ✅ File upload and download
- ✅ Session management (file and Redis)
- ✅ JWT authentication
- ✅ Database operations (CRUD)
- ✅ Email notifications
- ✅ Password encryption
- ✅ API integration
- ✅ E-commerce functionality
- ✅ Responsive design
- ✅ Error handling
- ✅ Security best practices

## Requirements Met

1. ✅ User registration form with file uploads and validations
2. ✅ Express login with file session store
3. ✅ Express login with Redis session store
4. ✅ Admin ERP panel with CRUD operations and email
5. ✅ Employee site with JWT authentication
6. ✅ API integration utility
7. ✅ Shopping cart with admin and user interfaces

All applications are fully functional and demonstrate modern web development practices.
