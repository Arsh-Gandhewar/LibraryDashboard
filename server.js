/**
 * server.js — Entry point for the Library Management Dashboard API.
 *
 * Loads environment variables, connects to MongoDB, sets up middleware,
 * mounts API routes, and starts the Express server.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

// Load environment variables from .env file
require('dotenv').config();

const connectDB = require('./backend/config/db');
const studentRoutes = require('./backend/routes/students');

const app = express();

// --------------- Middleware ---------------

// Enable Cross-Origin Resource Sharing for all origins
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Frontend is now managed by Vite in the /client directory, 
// so we don't serve static files from /public anymore in dev.
// --------------- API Routes ---------------

// Lightweight health check endpoint for uptime monitoring & keep-alive
app.get(['/health', '/api/health'], (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime(), timestamp: new Date() });
});

// All API endpoints are mounted under /api
app.use('/api', studentRoutes);

// --------------- Start Server ---------------

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    // Connect to MongoDB Atlas before accepting requests
    await connectDB();

    // Start background jobs
    const { initCronJobs } = require('./backend/services/cronService');
    initCronJobs();

    // Keep-alive mechanism to prevent free-tier hosting (like Render) from sleeping after 15 mins
    const externalUrl = process.env.RENDER_EXTERNAL_URL || process.env.BACKEND_URL;
    if (externalUrl) {
      const axios = require('axios');
      // Ping every 14 minutes (Render sleeps after 15 minutes of inactivity)
      setInterval(async () => {
        try {
          await axios.get(`${externalUrl}/health`);
          console.log('⚡ Keep-alive ping sent to prevent cold-start');
        } catch (e) {
          console.warn('⚠️ Keep-alive ping failed:', e.message);
        }
      }, 14 * 60 * 1000);
    }

    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
})();
