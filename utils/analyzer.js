const crypto = require("crypto");

function analyzeString(value) {
  const cleanValue = value.trim();
  const lower = cleanValue.toLowerCase();

  const length = cleanValue.length;
  const is_palindrome = lower === [...lower].reverse().join("");
  const unique_characters = new Set(cleanValue).size;
  const word_count = cleanValue.split(/\s+/).filter(Boolean).length;

  const sha256_hash = crypto
    .createHash("sha256")
    .update(cleanValue)
    .digest("hex");

  const character_frequency_map = {};
  for (const char of cleanValue) {
    character_frequency_map[char] = (character_frequency_map[char] || 0) + 1;
  }

  return {
    length,
    is_palindrome,
    unique_characters,
    word_count,
    sha256_hash,
    character_frequency_map,
  };
}

module.exports = analyzeString;
