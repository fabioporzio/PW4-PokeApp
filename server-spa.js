#!/usr/bin/env node

/**
 * Simple Express server with SPA fallback for Angular routing
 */

const express = require('express');
const compression = require('compression');
const path = require('path');

const app = express();
const PORT = 8080;
const DIST_FOLDER = path.join(__dirname, 'dist/PW4-pokedex/browser');

// Enable gzip compression
app.use(compression());

// Disable caching for testing
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
});

// Serve static files from the dist folder
app.use(express.static(DIST_FOLDER, { 
  maxAge: 0,
  etag: false
}));

// SPA fallback - serve index.html for all other routes
app.use((req, res) => {
  res.sendFile(path.join(DIST_FOLDER, 'index.html'));
});

// Start the server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at:`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`   http://127.0.0.1:${PORT}`);
  console.log(`\n✅ GZIP compression: enabled`);
  console.log(`✅ SPA routing: enabled`);
  console.log(`\nPress Ctrl+C to stop\n`);
});
