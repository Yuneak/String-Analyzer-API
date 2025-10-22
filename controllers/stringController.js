// controllers/stringController.js
const fs = require('fs');
const path = require('path');
const analyzeString = require('../utils/analyzer');
const parseNaturalLanguage = require('../utils/nlpParser');

const DB_PATH = path.join(__dirname, '..', 'data', 'strings.json');

// Helper: load DB (synchronous for simplicity)
function loadDB() {
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

// Helper: save DB
function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// POST /strings
function createString(req, res) {
  const { value } = req.body;

  // Validation: presence
  if (value === undefined) return res.status(400).json({ error: 'Missing "value" field' });
  if (typeof value !== 'string') return res.status(422).json({ error: '"value" must be a string' });

  const trimmed = value.trim();
  const db = loadDB();

  // check duplicate by exact value
  if (db.find(item => item.value === trimmed)) {
    return res.status(409).json({ error: 'String already exists' });
  }

  const props = analyzeString(trimmed);
  const record = {
    id: props.sha256_hash,
    value: trimmed,
    properties: props,
    created_at: new Date().toISOString()
  };

  db.push(record);
  saveDB(db);

  return res.status(201).json(record);
}

// GET /strings/:value
function getString(req, res) {
  const rawValue = req.params.value;
  if (!rawValue) return res.status(400).json({ error: 'Missing parameter' });

  const db = loadDB();
  // Note: URL param may be encoded, decode it
  const decoded = decodeURIComponent(rawValue);
  const record = db.find(item => item.value === decoded);
  if (!record) return res.status(404).json({ error: 'String not found' });

  return res.status(200).json(record);
}

// Helper: apply filters to dataset
function applyFilters(data, query) {
  return data.filter(item => {
    const props = item.properties;

    // is_palindrome
    if (query.is_palindrome !== undefined) {
      const q = (query.is_palindrome === 'true' || query.is_palindrome === true || query.is_palindrome === '1');
      if (props.is_palindrome !== q) return false;
    }

    // min_length
    if (query.min_length !== undefined) {
      const min = parseInt(query.min_length, 10);
      if (Number.isNaN(min) || props.length < min) return false;
    }

    // max_length
    if (query.max_length !== undefined) {
      const max = parseInt(query.max_length, 10);
      if (Number.isNaN(max) || props.length > max) return false;
    }

    // word_count
    if (query.word_count !== undefined) {
      const wc = parseInt(query.word_count, 10);
      if (Number.isNaN(wc) || props.word_count !== wc) return false;
    }

    // contains_character
    if (query.contains_character !== undefined) {
      const c = String(query.contains_character);
      if (c.length !== 1) return false;
      if (!(c in props.character_frequency_map)) return false;
    }

    return true;
  });
}

// GET /strings  (with filters)
function getAllStrings(req, res) {
  const query = req.query || {};
  const db = loadDB();

  // Validate query param types roughly
  try {
    const filtered = applyFilters(db, query);
    return res.status(200).json({
      data: filtered,
      count: filtered.length,
      filters_applied: query
    });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid query parameters' });
  }
}

// GET /strings/filter-by-natural-language?query=...
function filterByNaturalLanguage(req, res) {
  const q = req.query.query;
  if (!q) return res.status(400).json({ error: 'Missing query parameter' });

  try {
    const parsed = parseNaturalLanguage(q);
    const db = loadDB();
    const filtered = applyFilters(db, parsed.parsedFilters);
    return res.status(200).json({
      data: filtered,
      count: filtered.length,
      interpreted_query: parsed
    });
  } catch (err) {
    if (err.message && err.message.includes('Unable to parse')) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(422).json({ error: err.message || 'Could not parse query' });
  }
}

// DELETE /strings/:value
function deleteString(req, res) {
  const rawValue = req.params.value;
  if (!rawValue) return res.status(400).json({ error: 'Missing parameter' });

  const decoded = decodeURIComponent(rawValue);
  const db = loadDB();
  const idx = db.findIndex(item => item.value === decoded);
  if (idx === -1) return res.status(404).json({ error: 'String not found' });

  db.splice(idx, 1);
  saveDB(db);
  return res.status(204).send(); // No Content
}

module.exports = {
  createString,
  getString,
  getAllStrings,
  filterByNaturalLanguage,
  deleteString
};
