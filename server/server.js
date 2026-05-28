const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Custom Logger Middleware (implements curriculum request logging)
app.use((req, res, next) => {
  console.log(`\x1b[36m[API Request]\x1b[0m ${req.method} ${req.originalUrl} - ${new Date().toISOString()}`);
  next();
});

// Set up server routes (supporting both original and curriculum aliases for double compatibility)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/auth', require('./routes/authRoutes'));

app.use('/api/products', require('./routes/products'));
app.use('/api/products', require('./routes/productRoutes'));

app.use('/api/orders', require('./routes/orders'));

app.use('/api/cart', require('./routes/cart'));
app.use('/api/cart', require('./routes/cartRoutes'));

app.use('/api/chat', require('./routes/chat'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// --- Centralized Error Handling Middleware (Curriculum Compliant) ---
const errorHandler = (err, req, res, next) => {
  // Log the error for server-side debugging
  console.error(`\x1b[31m[API Error]\x1b[0m ${err.name}: ${err.message} - ${req.originalUrl}`);

  // Determine status code and message
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Handle specific Mongoose errors
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Resource not found (Invalid ID)';
  }
  if (err.code === 11000) { // MongoDB duplicate key error
    statusCode = 400;
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    message = `Duplicate field value entered for ${field}`;
  }
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map(val => val.message).join(', ');
  }

  // Send response
  res.status(statusCode).json({
    message: message,
    stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
  });
};

app.use(errorHandler);

// Port configuration
const PORT = process.env.PORT || 5000;

// Start Server after Database connection check
const startServer = async () => {
  // Connect to Database (handles both MongoDB and JSON Fallback)
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`\x1b[35m🚀 Apparel Artisan API Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode\x1b[0m`);
  });
};

startServer();
