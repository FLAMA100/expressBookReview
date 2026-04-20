const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const { authenticated, isValid, users } = require('./router/auth_users.js');
const { general } = require('./router/general.js');

const app = express();
const PORT = 5000;
const JWT_SECRET = "fingerprint_customer";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session setup
app.use("/customer", session({
  secret: "fingerprint_customer",
  resave: true,
  saveUninitialized: true
}));

// JWT Authentication middleware for protected /auth routes
app.use("/customer/auth", (req, res, next) => {
  if (req.session.authorization) {
    const token = req.session.authorization['accessToken'];
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (!err) {
        req.user = user;
        next();
      } else {
        return res.status(403).json({ message: "User not authenticated." });
      }
    });
  } else {
    return res.status(403).json({ message: "User not logged in." });
  }
});

// Public routes
app.use("/customer", general);

// Authenticated routes
app.use("/customer", authenticated);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
