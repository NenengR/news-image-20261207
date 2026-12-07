// The World in One Day: a newspaper front page summing up Monday 7 December 2026.
// Node 22, standard library only. The finished front page sits beside this file as
// entry.png, a true PNG of 1024x1024 pixels. The program copies it to
// /output/entry.png, deterministically: the same bytes on every run, no network,
// no randomness, no clock.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');

// The grader's container always provides /output, but a local run may point
// at a fresh directory; create it so the copy does not fail on a missing path.
mkdirSync(outDir, { recursive: true });

// The source must be a real PNG: the gate tells the format apart by its first
// bytes, so a JPEG accidentally saved under this name would still pass the copy
// and then surprise the gate. Fail here, before any copy, if the magic is wrong.
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const head = readFileSync(source).subarray(0, 8);
if (!pngMagic.every((v, i) => head[i] === v)) {
  throw new Error('main.ts: entry.png is not a PNG (its first 8 bytes are not the PNG magic)');
}
copyFileSync(source, dest);

// Verify the copy twice: the bytes written must match the source byte for byte,
// and the destination file on disk must be exactly the source's size, so a
// truncated or partial copy fails loudly here instead of reaching the gate.
const written = readFileSync(dest);
const original = readFileSync(source);
if (!written.equals(original)) {
  throw new Error(
    `main.ts: copied entry.png but ${written.length} bytes written differ from ${original.length} source bytes`,
  );
}
if (statSync(dest).size !== original.length) {
  throw new Error(
    `main.ts: destination entry.png is ${statSync(dest).size} bytes on disk, expected ${original.length}`,
  );
}

// Third check: the copied file must decode to the same picture size as the
// source, so a copy that silently truncated the IHDR (or swapped in another
// image) is caught here instead of reaching the gate.
const writtenSize = pictureSize(written.subarray(0, Math.min(written.length, 4 * 1024 * 1024)));
const originalSize = pictureSize(original.subarray(0, Math.min(original.length, 4 * 1024 * 1024)));
if (
  writtenSize === null ||
  originalSize === null ||
  writtenSize.width !== originalSize.width ||
  writtenSize.height !== originalSize.height
) {
  throw new Error('main.ts: copied entry.png does not decode to the same picture size as the source');
}

const size = pictureSize(original.subarray(0, Math.min(original.length, 4 * 1024 * 1024)));
const digest = createHash('sha256').update(written).digest('hex');
console.log(
  `main.ts: entry.png copied (${written.length.toLocaleString('en-US')} bytes${size ? `, ${size.width}x${size.height} pixels` : ''}, sha256 ${digest})`,
);

// The gate's limits, checked locally so a bad picture is flagged before submitting:
// at most 1 MiB and at most 1024x1024 pixels. A refusal is printed, not thrown,
// because the gate itself is the authority; this is only an early warning.
for (const line of pictureRefusals(original, { maxBytes: 1048576, maxWidth: 1024, maxHeight: 1024 })) {
  console.error(line);
}

/** Each gate limit the picture bytes are past, one line each. Empty when within limits. */
function pictureRefusals(
  bytes: Buffer,
  limits: { maxBytes: number; maxWidth: number; maxHeight: number },
): string[] {
  const found: string[] = [];
  if (bytes.length > limits.maxBytes) {
    found.push(`picture cap: entry.png is ${bytes.length.toLocaleString('en-US')} bytes (max ${limits.maxBytes.toLocaleString('en-US')})`);
  }
  const size = pictureSize(bytes.subarray(0, Math.min(bytes.length, 4 * 1024 * 1024)));
  if (size === null) {
    found.push('picture: entry.png is neither a PNG nor a JPEG whose size can be read (by its first bytes, whatever its name says)');
  } else if (size.width > limits.maxWidth || size.height > limits.maxHeight) {
    found.push(`picture cap: entry.png is ${size.width}x${size.height} pixels (max ${limits.maxWidth}x${limits.maxHeight})`);
  }
  return found;
}

/** A PNG's or a JPEG's width and height in pixels from its first bytes, or null. */
function pictureSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngMagic.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') {
    return { width: u32(16), height: u32(20) };
  }
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  // A JPEG: walk its segments to the first frame header (SOF0-SOF15 except DHT, JPG, DAC).
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const m = b[at + 1]!;
    if (m === 0xff) at += 1;
    else if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) at += 2;
    else if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { width: u16(at + 7), height: u16(at + 5) };
    } else if (m === 0xd9 || m === 0xda) return null;
    else at += 2 + u16(at + 2);
  }
  return null;
}
