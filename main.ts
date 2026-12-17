// Fastest Bulk IBAN Checksum Validator in Node (make.fun bounty).
//
// For each input line: remove spaces, upper-case a-z. If the first two
// remaining characters are not both ASCII letters A-Z, answer "XX INVALID".
// Otherwise CC is those two letters and the line is valid iff its length is
// 15..34, it matches /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and the rearranged number
// (first 4 chars moved to the end, letters as 10..35) is 1 mod 97.
//
// The scan is a single pass over the raw bytes: the only whitespace in the
// tests is the space byte, and every non-ASCII byte is >= 0x80, so it can
// never be a letter, a digit, a space or a line feed. One 256-entry table
// maps each byte to its numeric value (digits 0..9, letters 10..35 with a-z
// folded onto A-Z, anything else 255), so classification is a single lookup.
// The mod-97 remainder for the tail (characters from index 4 on) is
// accumulated during the scan and reduced whenever it passes 10^7, which
// keeps every intermediate product inside 32-bit integer range; the first
// four characters are folded in at the end of the line. Answers are written
// as bytes into a growable Uint8Array, the fixed suffixes copied from small
// templates.

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const names = readdirSync(inDir);
let inName = '';
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith('.in')) { inName = names[i]; break; }
}
const buf = readFileSync(inDir + '/' + inName);
const id = inName.slice(0, -3);
const data = new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
const len = data.length;

const VAL = new Uint8Array(256).fill(255);
for (let c = 48; c <= 57; c++) VAL[c] = c - 48;
for (let c = 65; c <= 90; c++) VAL[c] = c - 55;
for (let c = 97; c <= 122; c++) VAL[c] = c - 87;

const SUF_V = new Uint8Array([86, 65, 76, 73, 68, 10]);              // "VALID\n"
const SUF_I = new Uint8Array([73, 78, 86, 65, 76, 73, 68, 10]);      // "INVALID\n"
const XX_I = new Uint8Array([88, 88, 32, 73, 78, 86, 65, 76, 73, 68, 10]); // "XX INVALID\n"

let cap = len * 2 + 64;
let out = new Uint8Array(cap);
let o = 0;

// Per-line state: n counts non-space characters; cc0/cc1 are the first two
// (0 while unset); v0..v3 are the numeric values of the first four; r is
// the running remainder over the tail (characters from index 4 on).
let n = 0, cc0 = 0, cc1 = 0, bad = false, r = 0;
let v0 = 0, v1 = 0, v2 = 0, v3 = 0;

for (let i = 0; i < len; i++) {
  let b = data[i];
  if (b === 10) {
    if (o + 11 > cap) {
      const bigger = new Uint8Array(cap * 2);
      bigger.set(out.subarray(0, o));
      out = bigger; cap *= 2;
    }
    if (n < 2 || cc0 === 0) {
      out.set(XX_I, o); o += 11;
    } else {
      out[o++] = cc0; out[o++] = cc1; out[o++] = 32;
      let valid = false;
      if (!bad && n >= 15 && n <= 34) {
        // Fold the head in: two letters (two digits each), then two digits.
        let x = r % 97;
        x = (x * 100 + v0) % 97;
        x = (x * 100 + v1) % 97;
        x = (x * 10 + v2) % 97;
        x = (x * 10 + v3) % 97;
        valid = x === 1;
      }
      if (valid) { out.set(SUF_V, o); o += 6; }
      else { out.set(SUF_I, o); o += 8; }
    }
    n = 0; cc0 = 0; cc1 = 0; bad = false; r = 0;
    continue;
  }
  if (b === 32) continue;
  const v = VAL[b];
  n++;
  if (n === 1) {
    if (v >= 10 && v <= 35) { cc0 = b >= 97 ? b - 32 : b; v0 = v; } else bad = true;
    continue;
  }
  if (n === 2) {
    if (v >= 10 && v <= 35) { cc1 = b >= 97 ? b - 32 : b; v1 = v; } else { cc0 = 0; bad = true; }
    continue;
  }
  if (bad) continue;
  // n outside 5..34: the check digits (n 3..4) or too long (n > 34).
  if (((n - 5) >>> 0) > 29) {
    if (n > 34) { bad = true; continue; }
    if (v <= 9) { if (n === 3) v2 = v; else v3 = v; } else bad = true;
    continue;
  }
  if (v > 35) { bad = true; continue; }
  r = v > 9 ? r * 100 + v : r * 10 + v;
  if (r > 10000000) r %= 97;
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + id + '.out', out.subarray(0, o));
