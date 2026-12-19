const express = require('express');
const helmet = require('helmet');
const limiter = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const issueRoutes = require('./routes/issueRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Connect to DB
require('./config/db');

// Creating server
const app = express();
app.use(express.json());
app.use(helmet());

const rateLimit = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 5,
    message: "Please Try After 5 Minutes"
});

app.use("/login", rateLimit);
app.use("/register", rateLimit);

// Mount routes
app.use('/', authRoutes);
app.use('/', userRoutes);
app.use('/', issueRoutes);
app.use('/', notificationRoutes);
app.use('/', adminRoutes);

module.exports = app;