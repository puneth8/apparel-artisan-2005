const express = require('express');
const router = express.Router();
const authRouter = require('./auth');

// Forward all auth requests to auth.js
router.use('/', authRouter);

module.exports = router;
