#!/usr/bin/env node
/**
 * HEIC/HEIF → WebP converter with EXIF auto-orient.
 *
 * Usage:
 *   node scripts/heic-to-webp.mjs <input> [--out <dir>] [--quality <1-100>]
 *
 *   <input>       a single .heic/.heif file OR a directory (converts every
 *                 HEIC/HEIF inside, non-recursive)
 *   --out <dir>   output directory (default: alongside each source file)
 *   --quality N   WebP quality 1-100 (default: 80)
 *
 * iPhone HEICs are HEVC-coded, which sharp's prebuilt libheif cannot
 * decode, so heic-convert (bundled libheif wasm) decodes HEIC → PNG first;
 * sharp then auto-orients (.rotate() bakes the EXIF orientation into the
 * pixels — fixes sideways photos) and encodes WebP.
 */
import {readdir, mkdir, stat, readFile} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import heicConvert from 'heic-convert';

const HEIC_EXT = new Set(['.heic', '.heif']);

const isHeic = (file) => HEIC_EXT.has(path.extname(file).toLowerCase());
const webpName = (file) => `${path.basename(file, path.extname(file))}.webp`;

function parseArgs(argv) {
  const args = {input: undefined, out: undefined, quality: 80};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') args.out = argv[++i];
    else if (a === '--quality') args.quality = Number(argv[++i]);
    else if (!a.startsWith('--')) args.input ??= a;
  }
  return args;
}

async function listInputs(input) {
  const info = await stat(input);
  if (info.isDirectory()) {
    const entries = await readdir(input);
    return entries.filter(isHeic).map((e) => path.join(input, e));
  }
  if (!isHeic(input)) throw new Error(`Not a HEIC/HEIF file: ${input}`);
  return [input];
}

async function convert(file, outDir, quality) {
  const dir = outDir ?? path.dirname(file);
  await mkdir(dir, {recursive: true});
  const dest = path.join(dir, webpName(file));
  const png = await heicConvert({buffer: await readFile(file), format: 'PNG'});
  await sharp(png).rotate().webp({quality}).toFile(dest);
  return dest;
}

async function main() {
  const {input, out, quality} = parseArgs(process.argv.slice(2));
  if (!input) {
    console.error('Usage: node scripts/heic-to-webp.mjs <input> [--out <dir>] [--quality <1-100>]');
    process.exit(1);
  }
  if (!Number.isFinite(quality) || quality < 1 || quality > 100) {
    console.error(`Invalid --quality: must be 1-100`);
    process.exit(1);
  }

  const files = await listInputs(input);
  if (files.length === 0) {
    console.log('No HEIC/HEIF files found.');
    return;
  }

  console.log(`Converting ${files.length} file(s) at quality ${quality}…`);
  let failed = 0;
  for (const file of files) {
    try {
      const dest = await convert(file, out, quality);
      console.log(`  ${path.basename(file)} → ${path.relative(process.cwd(), dest)}`);
    } catch (err) {
      failed++;
      console.warn(`  ${path.basename(file)} — skipped: ${err.message}`);
    }
  }
  console.log(`Done. ${files.length - failed} converted, ${failed} skipped.`);
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
