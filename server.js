// server.js
const express = require('express');              // import Express
const app = express();                           // create app instance
const port = process.env.PORT || 3000;           // port configuration

app.use(express.json());                         // parse JSON request bodies

// simple request logger for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// routes
const stringsRouter = require('./routes/strings');
app.use('/strings', stringsRouter);

// health-check root
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'String Analyzer API' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// global error handler (fallback)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server Error' });
});

// start server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
