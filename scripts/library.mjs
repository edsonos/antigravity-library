import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const windows = process.platform === 'win32';

const groups = {
  images: 'png jpg jpeg gif webp avif bmp ico svg tif tiff heic heif',
  documents: 'pdf doc docx odt rtf txt md markdown',
  spreadsheets: 'xls xlsx ods csv tsv',
  presentations: 'ppt pptx odp',
  media: 'mp4 mov mkv webm avi mp3 wav m4a ogg flac',
  code: 'py js jsx ts tsx html htm css scss json jsonc yaml yml xml sql java c cpp h hpp cs go rs rb php sh ps1 bat cmd ipynb toml vue svelte',
  archives: 'zip 7z rar tar gz'
};

const category = new Map(
  Object.entries(groups).flatMap(([k, v]) => v.split(' ').map(x => [x, k]))
);

const mime = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  svg: 'image/svg+xml'
};

const textExt = new Set(
  'txt md markdown csv tsv py js jsx ts tsx html htm css scss json jsonc yaml yml xml sql java c cpp h hpp cs go rs rb php sh ps1 bat cmd toml vue svelte'.split(' ')
);

const ignored = new Set([
  'node_modules', 'vendor', '__pycache__', 'dist', 'build', 'target',
  'coverage', 'venv', 'site-packages', 'windows', 'system volume information', '$recycle.bin'
]);

const secrets = /^(\.env(?:\.|$)|credentials(?:\.|$)|secrets?(?:\.|$)|id_(?:rsa|ed25519|ecdsa)(?:\.|$)|service[-_]?account(?:\.|$))/i;
const hash = x => createHash('sha256').update(x).digest('hex').slice(0, 32);
const key = p => (windows ? p.toLowerCase() : p);
const inside = (root, p) => {
  const r = path.relative(root, p);
  return r !== '' && r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r);
};
const normalize = s => String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const limitNum = (n, def, min, max) => (Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : def);
const blank = () => ({ roots: [], favorites: [] });
const DEFAULT_APPEARANCE = Object.freeze({
  theme: 'host',
  accent: 'auto',
  density: 'comfortable',
  lang: 'en',
  showFavoritesShortcut: true
});
const VALID_LANGS = ['en', 'pt-BR', 'es'];

function validateAppearance(a) {
  const lang = a && a.lang === undefined ? 'en' : a?.lang;
  const showFavoritesShortcut =
    a && a.showFavoritesShortcut === undefined ? true : a?.showFavoritesShortcut;
  if (
    !a ||
    !['host', 'light', 'dark'].includes(a.theme) ||
    !(a.accent === 'auto' || (typeof a.accent === 'string' && /^#[0-9a-f]{6}$/i.test(a.accent))) ||
    !['comfortable', 'compact'].includes(a.density) ||
    !VALID_LANGS.includes(lang) ||
    typeof showFavoritesShortcut !== 'boolean'
  ) {
    throw Error('Invalid appearance configuration.');
  }
  return { theme: a.theme, accent: a.accent.toLowerCase(), density: a.density, lang, showFavoritesShortcut };
}

// Run only bundled, fixed PowerShell code. User paths are passed through the environment,
// never interpolated into PowerShell source. No execution-policy changes are made.
async function powershell(script, tail, env = {}, options = {}) {
  const body = await fs.readFile(path.join(here, script), 'utf8');
  const code = '& {\n' + body + '\n} ' + tail;
  return exec(
    'powershell.exe',
    ['-NoProfile', '-STA', '-EncodedCommand', Buffer.from(code, 'utf16le').toString('base64')],
    { windowsHide: true, encoding: 'utf8', ...options, env: { ...process.env, ...env } }
  );
}

export class Library {
  constructor(dataDir = process.env.PLUGIN_DATA || path.join(os.homedir(), '.antigravity-library')) {
    this.dataDir = dataDir;
    this.appearancePath = path.join(dataDir, 'appearance.json');
    this.appearanceQueue = Promise.resolve();
    this.statePath = path.join(dataDir, 'library.json');
    this.state = blank();
    this.files = [];
    this.byId = new Map();
    this.lastScan = 0;
    this.warnings = [];
    this.scanning = null;
    this.saveQueue = Promise.resolve();
    this.thumbs = new Map();
    this.picking = false;
    this.ready = this.load();
  }

  async load() {
    await fs.mkdir(this.dataDir, { recursive: true });
    try {
      const s = JSON.parse(await fs.readFile(this.statePath, 'utf8'));
      if (!Array.isArray(s.roots) || !Array.isArray(s.favorites)) throw Error('Estado invalido');
      this.state = {
        roots: s.roots
          .filter(r => r && typeof r.id === 'string' && typeof r.path === 'string' && typeof r.name === 'string')
          .slice(0, 40),
        favorites: s.favorites.filter(x => typeof x === 'string').slice(0, 15000)
      };
    } catch (e) {
      if (e.code !== 'ENOENT') {
        throw Error('Could not read library.json. Preserve the file and fix the configuration: ' + e.message);
      }
    }
  }

  save() {
    const data = JSON.stringify(this.state, null, 2);
    const next = this.saveQueue.catch(() => {}).then(async () => {
      const tmp = this.statePath + '.' + randomUUID() + '.tmp';
      try {
        await fs.writeFile(tmp, data, { mode: 0o600 });
        await fs.rename(tmp, this.statePath);
      } finally {
        await fs.unlink(tmp).catch(() => {});
      }
    });
    this.saveQueue = next;
    return next;
  }

  async getAppearance() {
    await this.ready;
    await this.appearanceQueue.catch(() => {});
    try {
      return validateAppearance(JSON.parse(await fs.readFile(this.appearancePath, 'utf8')));
    } catch (e) {
      if (e.code === 'ENOENT') return { ...DEFAULT_APPEARANCE };
      throw Error('Could not read appearance.json: ' + e.message);
    }
  }

  async setAppearance(value) {
    await this.ready;
    const a = validateAppearance(value);
    const next = this.appearanceQueue.catch(() => {}).then(async () => {
      const tmp = this.appearancePath + '.' + randomUUID() + '.tmp';
      try {
        await fs.writeFile(tmp, JSON.stringify(a, null, 2), { mode: 0o600 });
        await fs.rename(tmp, this.appearancePath);
      } finally {
        await fs.unlink(tmp).catch(() => {});
      }
    });
    this.appearanceQueue = next;
    await next;
    return a;
  }

  async addRoot(folder, name) {
    // Only invoked from native picker or unit tests; not exported as a tool accepting paths.
    await this.ready;
    const real = await fs.realpath(folder);
    const st = await fs.stat(real);
    if (!st.isDirectory()) throw Error('Select a folder.');
    if (key(real) === key(path.parse(real).root) || key(real) === key(os.homedir())) {
      throw Error('Choose a project folder, not the entire drive or user home directory.');
    }
    if (windows && real.startsWith('\\\\')) throw Error('Network shares are not supported in this version.');
    if (this.state.roots.some(r => key(r.path) === key(real))) throw Error('This folder is already in the library.');
    if (this.state.roots.some(r => inside(r.path, real) || inside(real, r.path))) {
      throw Error('Choose a folder that is not inside another registered folder.');
    }
    if (this.state.roots.length >= 40) throw Error('Maximum limit of 40 folders reached.');
    const root = {
      id: randomUUID(),
      path: real,
      name: String(name || path.basename(real)).trim().slice(0, 100) || path.basename(real)
    };
    this.state.roots.push(root);
    await this.save();
    this.lastScan = 0;
    await this.scan(true);
    return root;
  }

  async renameRoot(id, name) {
    await this.ready;
    const root = this.state.roots.find(r => r.id === id);
    if (!root) throw Error('Folder not found.');
    const clean = String(name ?? '').trim().slice(0, 100);
    if (!clean) throw Error('Enter a valid folder name.');
    root.name = clean;
    await this.save();
    for (const f of this.files) {
      if (f.rootId === id) f.project = clean;
    }
    return { root };
  }

  async pickRoot(name) {
    if (!windows) throw Error('The native folder picker requires Windows.');
    if (this.picking) throw Error('A folder picker is already open.');
    this.picking = true;
    try {
      const { stdout } = await powershell('pick-folder.ps1', '', {}, { timeout: 110000, maxBuffer: 32768 });
      const folder = stdout.replace(/[\r\n]+$/, '');
      if (!folder) return { cancelled: true };
      return { root: await this.addRoot(folder, name) };
    } finally {
      this.picking = false;
    }
  }

  async removeRoot(id) {
    await this.ready;
    const old = this.state.roots.find(r => r.id === id);
    if (!old) throw Error('Folder not found.');
    this.state.roots = this.state.roots.filter(r => r.id !== id);
    const drop = new Set(this.files.filter(f => f.rootId === id).map(f => f.id));
    this.state.favorites = this.state.favorites.filter(f => !drop.has(f));
    await this.save();
    this.lastScan = 0;
    await this.scan(true);
    return { ok: true };
  }

  async scan(force = false) {
    await this.ready;
    if (this.scanning) {
      await this.scanning;
      if (force) return this.scan(true);
      return;
    }
    if (!force && this.lastScan && Date.now() - this.lastScan < 30000) return;
    this.scanning = this.buildIndex();
    try {
      await this.scanning;
    } finally {
      this.scanning = null;
    }
  }

  async buildIndex() {
    const files = [];
    const warnings = [];
    const seen = new Set();
    let examined = 0;
    const start = Date.now();
    const roots = [...this.state.roots];
    const capped = () => files.length >= 12000 || examined >= 70000 || Date.now() - start > 18000;

    for (const root of roots) {
      if (capped()) break;
      try {
        const real = await fs.realpath(root.path);
        if (key(real) !== key(root.path)) throw Error('Pasta redirecionada');
      } catch {
        warnings.push('Unavailable folder: ' + root.name);
        continue;
      }
      const queue = [{ dir: root.path, depth: 0 }];
      let skipped = 0;
      while (queue.length && !capped()) {
        const { dir, depth } = queue.pop();
        let entries;
        try {
          const real = await fs.realpath(dir);
          if (key(real) !== key(dir)) continue;
          entries = await fs.readdir(dir, { withFileTypes: true });
        } catch {
          skipped++;
          continue;
        }
        for (const entry of entries) {
          if (capped()) break;
          examined++;
          if (entry.name.startsWith('.') || secrets.test(entry.name) || entry.isSymbolicLink()) continue;
          const p = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (depth < 24 && !ignored.has(entry.name.toLowerCase())) queue.push({ dir: p, depth: depth + 1 });
            continue;
          }
          if (!entry.isFile()) continue;
          const ext = path.extname(entry.name).slice(1).toLowerCase();
          const type = category.get(ext);
          if (!type || seen.has(key(p))) continue;
          try {
            const st = await fs.lstat(p);
            if (!st.isFile() || st.isSymbolicLink()) continue;
            seen.add(key(p));
            files.push({
              id: hash(root.id + '\0' + key(p)),
              rootId: root.id,
              project: root.name,
              name: entry.name,
              relative: path.relative(root.path, p),
              path: p,
              uri: pathToFileURL(p).href,
              ext,
              type,
              size: st.size,
              modified: st.mtimeMs,
              preview: !!mime[ext] || textExt.has(ext),
              external: ['images', 'documents', 'spreadsheets', 'presentations', 'media'].includes(type) &&
                !['svg', 'md', 'markdown', 'csv', 'tsv'].includes(ext)
            });
          } catch {
            skipped++;
          }
        }
      }
      if (skipped) warnings.push(`${root.name}: ${skipped} inaccessible entry(ies).`);
    }
    if (capped()) {
      warnings.push('Indexing limit reached (12,000 files, 70,000 entries, or 18 seconds). Use smaller folders.');
    }
    this.files = files;
    this.byId = new Map(files.map(f => [f.id, f]));
    this.warnings = warnings;
    this.lastScan = Date.now();
  }

  async list(a = {}) {
    await this.scan(!!a.refresh);
    const fav = new Set(this.state.favorites);
    const q = normalize(a.query).slice(0, 300);
    const counts = { all: this.files.length, favorites: 0 };
    const rootCounts = {};
    for (const r of this.state.roots) rootCounts[r.id] = 0;

    for (const f of this.files) {
      counts[f.type] = (counts[f.type] || 0) + 1;
      if (fav.has(f.id)) counts.favorites++;
      rootCounts[f.rootId] = (rootCounts[f.rootId] || 0) + 1;
    }

    let resolvedRootId = a.rootId || 'all';
    if (resolvedRootId === 'all' && a.project) {
      const target = normalize(a.project);
      const matched = this.state.roots.find(r => r.id === a.project || normalize(r.name) === target || normalize(r.name).includes(target));
      if (matched) resolvedRootId = matched.id;
    }

    let rows = this.files.filter(f =>
      (resolvedRootId === 'all' || f.rootId === resolvedRootId) &&
      (!a.type || a.type === 'all' || a.type === f.type || (a.type === 'favorites' && fav.has(f.id))) &&
      (!q || normalize(f.name + ' ' + f.relative + ' ' + f.project).includes(q))
    );

    rows.sort((x, y) =>
      a.sort === 'name'
        ? x.name.localeCompare(y.name, 'pt-BR', { numeric: true })
        : a.sort === 'size'
          ? y.size - x.size
          : y.modified - x.modified || x.name.localeCompare(y.name)
    );

    const total = rows.length;
    const pageSize = limitNum(a.pageSize, 24, 1, 48);
    const page = Math.min(limitNum(a.page, 0, 0, 10000), Math.max(0, Math.ceil(total / pageSize) - 1));
    rows = rows.slice(page * pageSize, (page + 1) * pageSize).map(f => ({ ...f, favorite: fav.has(f.id) }));

    return {
      roots: this.state.roots,
      rootCounts,
      resolvedRootId,
      counts,
      total,
      page,
      pageSize,
      files: rows,
      warnings: this.warnings,
      lastScan: this.lastScan,
      platform: process.platform
    };
  }

  async safeFile(id) {
    await this.scan();
    const f = this.byId.get(id);
    if (!f) throw Error('File not found. Refresh the library.');
    const root = this.state.roots.find(r => r.id === f.rootId);
    if (!root) throw Error('Folder removed.');
    const realRoot = await fs.realpath(root.path);
    const real = await fs.realpath(f.path);
    if (key(realRoot) !== key(root.path) || key(real) !== key(f.path) || !inside(realRoot, real)) {
      throw Error('File is outside the registered folder or redirected.');
    }
    const st = await fs.lstat(real);
    if (!st.isFile() || st.isSymbolicLink()) throw Error('Invalid file.');
    return { ...f, size: st.size, modified: st.mtimeMs };
  }

  async favorite(id, value) {
    await this.safeFile(id);
    const set = new Set(this.state.favorites);
    if (value === true) set.add(id);
    else set.delete(id);
    this.state.favorites = [...set];
    await this.save();
    return { ok: true, favorite: set.has(id) };
  }

  async favoriteMany(ids, value) {
    if (!Array.isArray(ids) || !ids.length) throw Error('No files specified.');
    const unique = [...new Set(ids.filter(x => typeof x === 'string'))].slice(0, 100);
    const set = new Set(this.state.favorites);
    let count = 0;
    for (const id of unique) {
      await this.safeFile(id);
      if (value === true) set.add(id);
      else set.delete(id);
      count++;
    }
    this.state.favorites = [...set];
    await this.save();
    return { ok: true, count };
  }

  async preview(id, small = false) {
    const f = await this.safeFile(id);
    const max = small ? 384 * 1024 : 4 * 1024 * 1024;
    if (mime[f.ext] && f.size <= (f.ext === 'svg' ? Math.min(max, 256 * 1024) : max)) {
      const buf = await fs.readFile(f.path);
      if (buf.length > max) return { unavailable: 'File is too large for preview.' };
      return { kind: 'image', mime: mime[f.ext], base64: buf.toString('base64') };
    }
    if (mime[f.ext] && windows && ['png', 'jpg', 'jpeg', 'gif', 'bmp'].includes(f.ext) && f.size <= 40 * 1024 * 1024) {
      const cacheKey = f.id + ':' + f.modified + ':' + small;
      if (this.thumbs.has(cacheKey)) return this.thumbs.get(cacheKey);
      try {
        const { stdout } = await powershell(
          'thumbnail.ps1',
          '-ImagePath $env:WL_IMAGE_PATH -MaxEdge ([int]$env:WL_MAX_EDGE)',
          { WL_IMAGE_PATH: f.path, WL_MAX_EDGE: small ? '320' : '1280' },
          { timeout: 15000, maxBuffer: 3 * 1024 * 1024 }
        );
        const base64 = stdout.trim();
        if (!/^[A-Za-z0-9+/=]+$/.test(base64)) throw Error('Invalid image');
        const data = { kind: 'image', mime: 'image/jpeg', base64, reduced: true };
        this.thumbs.set(cacheKey, data);
        if (this.thumbs.size > 80) this.thumbs.delete(this.thumbs.keys().next().value);
        return data;
      } catch {
        return { unavailable: 'Thumbnail unavailable. Open the original file.' };
      }
    }
    if (!small && textExt.has(f.ext)) {
      const fd = await fs.open(f.path, 'r');
      try {
        const b = Buffer.alloc(Math.min(f.size, 64 * 1024));
        const { bytesRead } = await fd.read(b, 0, b.length, 0);
        return { kind: 'text', text: b.subarray(0, bytesRead).toString('utf8'), truncated: f.size > bytesRead };
      } finally {
        await fd.close();
      }
    }
    return { unavailable: 'No preview available for this format or size. Open the original file.' };
  }

  async readResource(id) {
    const f = await this.safeFile(id);
    const resourceUri = 'library://file/' + f.id;
    if (textExt.has(f.ext)) {
      const fd = await fs.open(f.path, 'r');
      try {
        const limit = 256 * 1024;
        const b = Buffer.alloc(Math.min(f.size, limit));
        const { bytesRead } = await fd.read(b, 0, b.length, 0);
        const body = b.subarray(0, bytesRead).toString('utf8');
        const suffix = f.size > bytesRead ? `\n\n[Truncated to first 256 KiB. Full path: ${f.path}]` : '';
        return { uri: resourceUri, mimeType: 'text/plain; charset=utf-8', text: body + suffix };
      } finally {
        await fd.close();
      }
    }
    if (mime[f.ext] && f.size <= 4 * 1024 * 1024) {
      const buf = await fs.readFile(f.path);
      return { uri: resourceUri, mimeType: mime[f.ext], blob: buf.toString('base64') };
    }
    return {
      uri: resourceUri,
      mimeType: 'text/plain; charset=utf-8',
      text: `File: ${f.name}\nProject: ${f.project}\nPath: ${f.path}\nType: ${f.type} (.${f.ext})\nSize: ${f.size} bytes\nModified: ${new Date(f.modified).toISOString()}`
    };
  }

  async locate(id, open = false) {
    const f = await this.safeFile(id);
    if (!windows) throw Error('This action requires Windows.');
    if (open && !f.external) throw Error('Use Open in Antigravity for this file type.');
    const args = open ? [f.path] : ['/select,' + f.path];
    await new Promise((resolve, reject) => {
      const p = spawn('explorer.exe', args, { shell: false, windowsHide: true, detached: true, stdio: 'ignore' });
      p.once('error', reject);
      p.once('spawn', () => {
        p.unref();
        resolve();
      });
    });
    return { ok: true };
  }
}
