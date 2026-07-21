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
 *   --quality N   WebP quality, integer 1-100 (default: 80)
 *   --force       overwrite existing .webp files (default: skip them)
 *
 * iPhone HEICs are HEVC-coded, which sharp's prebuilt libheif cannot
 * decode, so heic-convert (bundled libheif wasm) decodes HEIC → PNG first,
 * then sharp encodes WebP.
 *
 * Orientation: libheif applies the HEIF `irot` transform at decode time, so
 * the PNG already comes out upright — that (not sharp) is what fixes sideways
 * iPhone photos. heic-convert writes the PNG from raw RGBA via pngjs and
 * carries no EXIF, so the .rotate() below is a no-op for this pipeline; it is
 * kept only as a defensive net for inputs that do carry EXIF orientation.
 */
import {readdir, mkdir, stat, readFile, access} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import heicConvert from 'heic-convert';

const HEIC_EXT = new Set(['.heic', '.heif']);

const isHeic = (file) => HEIC_EXT.has(path.extname(file).toLowerCase());
const webpName = (file) => `${path.basename(file, path.extname(file))}.webp`;

/** A bad invocation: reported as a one-line message + usage, never a stack. */
class UsageError extends Error {}

/** Reads the value after a flag, refusing a missing one or another flag. */
function flagValue(argv, i, flag) {
  const value = argv[i];
  if (value === undefined || value.startsWith('--')) {
    throw new UsageError(`Missing value for ${flag}`);
  }
  return value;
}

function parseArgs(argv) {
  const args = {input: undefined, out: undefined, quality: 80, force: false};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') args.out = flagValue(argv, ++i, '--out');
    else if (a === '--quality') args.quality = Number(flagValue(argv, ++i, '--quality'));
    else if (a === '--force') args.force = true;
    else if (a.startsWith('--')) throw new UsageError(`Unknown option: ${a}`);
    else if (args.input === undefined) args.input = a;
    // Only one input is supported: a shell glob would otherwise convert just
    // the first match silently. Point the script at the directory instead.
    else throw new UsageError(`Unexpected extra argument: ${a} (pass a single file or directory)`);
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

const exists = (file) => access(file).then(() => true, () => false);

/**
 * Converts one file. Returns the destination path, or null when an existing
 * .webp was left untouched. Extensions are stripped for the output name, so
 * foo.heic and foo.heif in one directory both target foo.webp — without this
 * guard the second silently destroys the first.
 */
async function convert(file, outDir, quality, force) {
  const dir = outDir ?? path.dirname(file);
  await mkdir(dir, {recursive: true});
  const dest = path.join(dir, webpName(file));
  if (!force && (await exists(dest))) return null;
  const png = await heicConvert({buffer: await readFile(file), format: 'PNG'});
  await sharp(png).rotate().webp({quality}).toFile(dest);
  return dest;
}

const USAGE =
  'Usage: node scripts/heic-to-webp.mjs <input> [--out <dir>] [--quality <1-100>] [--force]';

async function main() {
  const {input, out, quality, force} = parseArgs(process.argv.slice(2));
  if (!input) {
    console.error(USAGE);
    process.exit(1);
  }
  // sharp rejects a fractional quality per file, so catch it once, upfront.
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    console.error('Invalid --quality: must be an integer 1-100');
    process.exit(1);
  }
  if (out !== undefined) {
    const info = await stat(out).catch(() => null);
    if (info && !info.isDirectory()) {
      console.error(`--out is not a directory: ${out}`);
      process.exit(1);
    }
  }

  const files = await listInputs(input);
  if (files.length === 0) {
    console.log('No HEIC/HEIF files found.');
    return;
  }

  console.log(`Converting ${files.length} file(s) at quality ${quality}…`);
  let converted = 0;
  let skipped = 0;
  let failed = 0;
  for (const file of files) {
    try {
      const dest = await convert(file, out, quality, force);
      if (dest === null) {
        skipped++;
        console.warn(`  ${path.basename(file)} — skipped: ${webpName(file)} already exists (use --force)`);
      } else {
        converted++;
        console.log(`  ${path.basename(file)} → ${path.relative(process.cwd(), dest)}`);
      }
    } catch (err) {
      failed++;
      console.warn(`  ${path.basename(file)} — failed: ${err.message}`);
    }
  }
  console.log(`Done. ${converted} converted, ${skipped} skipped, ${failed} failed.`);
  // Skips are not an error: re-running over a converted directory is a no-op
  // by design, so only real conversion failures poison the exit code.
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  if (err instanceof UsageError) {
    console.error(`${err.message}\n${USAGE}`);
    process.exit(1);
  }
  console.error(err.stack ?? err.message);
  process.exit(1);
});
