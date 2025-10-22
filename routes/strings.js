// routes/strings.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/stringController');

// POST /strings
router.post('/', controller.createString);

// GET /strings/filter-by-natural-language
router.get('/filter-by-natural-language', controller.filterByNaturalLanguage);

// GET /strings (list with query filters)
router.get('/', controller.getAllStrings);

// GET /strings/:value (specific string; placed after other GETs to avoid route conflicts)
router.get('/:value', controller.getString);

// DELETE /strings/:value
router.delete('/:value', controller.deleteString);

module.exports = router;
