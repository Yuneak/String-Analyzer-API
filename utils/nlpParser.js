// utils/nlpParser.js

/**
 * parseNaturalLanguage(query)
 * - very small heuristic parser that translates simple English queries into filter objects
 * - supports patterns like:
 *   - "all single word palindromic strings"
 *   - "strings longer than 10 characters"
 *   - "strings containing the letter z"
 *
 * Returns object: { parsedFilters: {...}, original: query } or throws an Error if unparseable.
 */

function parseNaturalLanguage(query) {
  const original = String(query || '').trim().toLowerCase();
  if (!original) throw new Error('Empty query');

  const filters = {};

  // single word -> word_count = 1
  if (/single word|one word/.test(original)) filters.word_count = 1;

  // palindromic -> is_palindrome = true
  if (/\bpalindromic\b|\bpalindrome\b|\bpalindromic strings\b/.test(original)) {
    filters.is_palindrome = true;
  }

  // strings longer than N characters -> min_length = N+1
  const longerMatch = original.match(/longer than (\d+)/);
  if (longerMatch) {
    filters.min_length = parseInt(longerMatch[1], 10) + 0; // keep as >= value
    // we'll treat "longer than 10" as min_length = 11 only if explicitly needed in filters; consumer can adjust
  }

  // "strings longer than 10 characters" also may appear as "longer than 10"
  const longerThanMatch = original.match(/longer than (\d+)/);
  if (longerThanMatch) filters.min_length = parseInt(longerThanMatch[1], 10) + 1;

  // "containing the letter X" or "containing the letter z"
  const containsMatch = original.match(/contain(?:ing)? the letter (\w)/);
  if (containsMatch) filters.contains_character = containsMatch[1];

  // "strings containing the letter z" simpler pattern:
  const containsSimple = original.match(/containing the letter (\w)/);
  if (containsSimple) filters.contains_character = containsSimple[1];

  // "strings containing the letter z" fallback: any "containing .* z"
  const charMatch = original.match(/contain(?:ing)? .* (\w)/);
  if (!filters.contains_character && charMatch) {
    // naive; ignore if it's a word like "strings"
    const c = charMatch[1];
    if (c && c.length === 1) filters.contains_character = c;
  }

  // if no filters were detected, throw parse error
  if (Object.keys(filters).length === 0) {
    throw new Error('Unable to parse natural language query');
  }

  return { original: query, parsedFilters: filters };
}

module.exports = parseNaturalLanguage;
