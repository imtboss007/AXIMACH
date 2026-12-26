'use strict';

// API-compatible derivative of max-mapper/extract-zip 2.0.1.
// Reject traversal, symlink parents, no-follow writes and symlink escapes.
const { constants, promises: fs } = require('node:fs');
const getStream = require('get-stream');
const path = require('node:path');
const { promisify } = require('node:util');
const stream = require('node:stream');
const yauzl = require('yauzl');
const debug = require('debug')('extract-zip');
const openZip = promisify(yauzl.open);
const pipeline = promisify(stream.pipeline);

function isInside(root, candidate) {
  const relative = path.relative(root, path.resolve(candidate));
  return relative === '' ||
    (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
}

function safeArchivePath(root, archiveName) {
  if (typeof archiveName !== 'string' || !archiveName || archiveName.includes('\0')) {
    throw new Error('Unsafe ZIP entry path: empty or invalid path.');
  }
  const normalized = archiveName.replace(/\\/g, '/');
  if (normalized.startsWith('/') || /^[a-zA-Z]:/.test(normalized) || normalized.startsWith('//')) {
    throw new Error('Unsafe absolute ZIP entry path: ' + archiveName);
  }
  const segments = normalized.split('/').filter(segment => segment !== '' && segment !== '.');
  if (!segments.length && (normalized === '.' || normalized === './' || normalized === '././')) {
    return { destination: root, isDirectoryName: true };
  }
  if (!segments.length || segments.some(segment => segment === '..' || segment.includes(':'))) {
    throw new Error('Unsafe ZIP entry traversal path: ' + archiveName);
  }
  const destination = path.resolve(root, ...segments);
  if (!isInside(root, destination)) {
    throw new Error('ZIP entry escapes the extraction directory: ' + archiveName);
  }
  return { destination, isDirectoryName: normalized.endsWith('/') };
}

async function lstatOrNull(filePath) {
  try { return await fs.lstat(filePath); }
  catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw error;
  }
}

async function ensureSafeDirectory(root, directory, mode = 0o755) {
  if (!isInside(root, directory)) throw new Error('Directory escapes the extraction root: ' + directory);
  const relative = path.relative(root, path.resolve(directory));
  if (!relative) return;
  let current = root;
  for (const segment of relative.split(path.sep).filter(Boolean)) {
    current = path.join(current, segment);
    try { await fs.mkdir(current, { mode }); }
    catch (error) { if (!error || error.code !== 'EEXIST') throw error; }
    const stat = await fs.lstat(current);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      throw new Error('Unsafe ZIP parent directory (symlink or non-directory): ' + current);
    }
    const canonical = await fs.realpath(current);
    if (!isInside(root, canonical)) {
      throw new Error('ZIP parent directory resolves outside the extraction root: ' + current);
    }
  }
}

async function assertDestinationAvailable(destination, allowRegularFileReplacement) {
  const stat = await lstatOrNull(destination);
  if (!stat) return;
  if (stat.isSymbolicLink()) throw new Error('Refusing to overwrite a symlink ZIP destination: ' + destination);
  if (allowRegularFileReplacement && stat.isFile()) {
    await fs.unlink(destination);
    return;
  }
  throw new Error('ZIP destination already exists with an incompatible type: ' + destination);
}

function entryMode(entry, isDirectory, options) {
  const raw = (entry.externalFileAttributes >>> 16) & 0xffff;
  if (raw !== 0) return raw & 0o777;
  return isDirectory ? (options.defaultDirMode || 0o755) : (options.defaultFileMode || 0o644);
}

function safeSymlinkTarget(root, destination, rawTarget) {
  if (typeof rawTarget !== 'string' || !rawTarget || rawTarget.includes('\0')) {
    throw new Error('Unsafe empty or invalid ZIP symlink target: ' + destination);
  }
  if (rawTarget.includes('\\')) {
    throw new Error('ZIP symlink target must use portable relative separators: ' + destination);
  }
  if (rawTarget.startsWith('/') || /^[a-zA-Z]:/.test(rawTarget) || rawTarget.startsWith('//')) {
    throw new Error('ZIP symlink target is absolute: ' + destination);
  }
  const resolved = path.resolve(path.dirname(destination), rawTarget);
  if (!isInside(root, resolved)) {
    throw new Error('ZIP symlink target escapes the extraction root: ' + destination);
  }
  return rawTarget;
}

async function validateExtractedSymlinks(root, symlinks) {
  for (const linkPath of symlinks) {
    try {
      const resolved = await fs.realpath(linkPath);
      if (!isInside(root, resolved)) {
        throw new Error('Extracted ZIP symlink resolves outside the extraction root: ' + linkPath);
      }
    } catch (error) {
      if (error && error.code === 'ENOENT') continue;
      throw error;
    }
  }
}

async function extract(zipPath, options) {
  if (!options || typeof options.dir !== 'string' || !path.isAbsolute(options.dir)) {
    throw new Error('Target directory is expected to be absolute');
  }
  await fs.mkdir(options.dir, { recursive: true });
  const root = await fs.realpath(options.dir);
  const zipfile = await openZip(zipPath, { lazyEntries: true, validateEntrySizes: true });
  const symlinks = [];

  return new Promise((resolve, reject) => {
    let settled = false;
    let canceled = false;
    const fail = error => {
      if (settled) return;
      settled = true;
      canceled = true;
      try { zipfile.close(); } catch { /* already closed */ }
      reject(error);
    };
    const finish = async () => {
      if (settled) return;
      try {
        await validateExtractedSymlinks(root, symlinks);
        settled = true;
        debug('ZIP extraction completed', zipPath);
        resolve();
      } catch (error) {
        fail(error);
      }
    };
    const processEntry = async entry => {
      if (canceled || settled) return;
      if (entry.fileName.startsWith('__MACOSX/')) {
        zipfile.readEntry();
        return;
      }
      try {
        const { destination, isDirectoryName } = safeArchivePath(root, entry.fileName);
        const rawMode = (entry.externalFileAttributes >>> 16) & 0xffff;
        const fileType = rawMode & 0xf000;
        const isSymlink = fileType === 0xa000;
        let isDirectory = isDirectoryName || fileType === 0x4000;
        const madeBy = entry.versionMadeBy >> 8;
        if (!isDirectory) isDirectory = (madeBy === 0 && entry.externalFileAttributes === 16);
        const mode = entryMode(entry, isDirectory, options);
        if (typeof options.onEntry === 'function') options.onEntry(entry, zipfile);

        if (isDirectory) {
          await ensureSafeDirectory(root, destination, mode || 0o755);
          zipfile.readEntry();
          return;
        }

        await ensureSafeDirectory(root, path.dirname(destination));
        if (isSymlink) {
          await assertDestinationAvailable(destination, false);
          const readStream = await promisify(zipfile.openReadStream.bind(zipfile))(entry);
          const rawTarget = await getStream(readStream, { encoding: 'utf8' });
          const target = safeSymlinkTarget(root, destination, rawTarget);
          await fs.symlink(target, destination);
          symlinks.push(destination);
          zipfile.readEntry();
          return;
        }

        await assertDestinationAvailable(destination, true);
        const readStream = await promisify(zipfile.openReadStream.bind(zipfile))(entry);
        const flags = constants.O_CREAT | constants.O_WRONLY | constants.O_EXCL | (constants.O_NOFOLLOW || 0);
        const handle = await fs.open(destination, flags, mode || 0o644);
        try {
          await pipeline(readStream, handle.createWriteStream({ autoClose: true }));
        } catch (error) {
          try { await fs.unlink(destination); } catch { /* partial-file cleanup is best-effort */ }
          throw error;
        }
        zipfile.readEntry();
      } catch (error) {
        fail(error);
      }
    };
    zipfile.on('error', fail);
    zipfile.on('close', () => { void finish(); });
    zipfile.on('entry', entry => { void processEntry(entry); });
    zipfile.readEntry();
  });
}

module.exports = extract;
