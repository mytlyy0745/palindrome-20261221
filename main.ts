// First to Pass: Longest Palindromic Substring
// Reads text from stdin, one string per line.
// For each line, writes one integer per line to stdout:
// the length (in Unicode code points) of the longest palindromic substring.
//
// Edge-case decisions:
// - Empty input ("") contains no lines, so nothing is printed.
// - A trailing newline terminates the last line and does NOT create an
//   extra empty line: "abc\n" is one line.
// - Interior / additional empty lines are real lines: "abc\n\n" is two
//   lines, the second empty -> 0. "\n" is one empty line -> 0.
// - Input without a final newline ("abc") is one line.
// - CRLF line endings: a single trailing "\r" is stripped from each line.
// - Lengths count Unicode code points (Array.from), so astral characters
//   such as emoji count as one unit, not two UTF-16 code units.
//
// Algorithm: Manacher's algorithm, O(n) time per line, O(n) space.
// Deterministic and offline: same input always produces the same bytes.

function longestPalindromicSubstringLength(chars) {
  const n = chars.length;
  if (n === 0) return 0;

  let best = 1;

  // Odd-length palindromes: d1[i] = radius count centered at i,
  // i.e. palindrome is chars[i - d1[i] + 1 .. i + d1[i] - 1],
  // length 2 * d1[i] - 1.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && chars[i - k] === chars[i + k]) k++;
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Early exit: the whole line is already a palindrome, so no
  // even-length palindrome can beat it; skip the second pass.
  if (best === n) return best;

  // Even-length palindromes: d2[i] = radius count centered between
  // i - 1 and i, i.e. palindrome is chars[i - d2[i] .. i + d2[i] - 1],
  // length 2 * d2[i].
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && chars[i - k - 1] === chars[i + k]) k++;
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function main() {
  const fs = require("fs");
  const input = fs.readFileSync(0, "utf8");

  if (input.length === 0) return; // no lines

  const lines = input.split("\n");
  // A trailing newline ends the last line; split() leaves a final empty
  // segment after it, which is not an extra line.
  if (input.endsWith("\n")) lines.pop();

  const out = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (line.endsWith("\r")) line = line.slice(0, -1); // CRLF
    // Fast path: for pure-ASCII lines every code point is one UTF-16 code
    // unit, so the string itself can be indexed directly (line[i],
    // line.length) with results identical to Array.from(line), without
    // allocating an array. Non-ASCII lines still go through Array.from so
    // astral characters count as one code point.
    const chars = /[^\x00-\x7f]/.test(line) ? Array.from(line) : line;
    out[i] = String(longestPalindromicSubstringLength(chars));
  }
  process.stdout.write(out.join("\n") + "\n");
}

main();
