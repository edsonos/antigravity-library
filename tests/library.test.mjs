import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { Library } from '../scripts/library.mjs';

const fixture = async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'wl-test-'));
  const project = path.join(temp, 'Projeto Árvore');
  const data = path.join(temp, 'data');
  await fs.mkdir(path.join(project, 'assets'), { recursive: true });
  await fs.mkdir(path.join(project, 'node_modules'), { recursive: true });
  await fs.writeFile(path.join(project, 'relatório.pdf'), 'fake pdf');
  await fs.writeFile(
    path.join(project, 'assets', 'imagem.png'),
    Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3d0AAAAASUVORK5CYII=', 'base64')
  );
  await fs.writeFile(path.join(project, 'README.md'), 'Olá mundo');
  await fs.writeFile(path.join(project, 'node_modules', 'ignored.js'), 'no');
  await fs.writeFile(path.join(project, '.env'), 'secret');
  await fs.writeFile(path.join(project, 'credentials.json'), 'secret');
  await fs.writeFile(path.join(temp, 'outside.txt'), 'private');
  try {
    await fs.symlink(path.join(temp, 'outside.txt'), path.join(project, 'link.txt'));
  } catch {}
  return { temp, project, data };
};

test('index, filters, preview, rename, batch favorites, resources, and removal', async () => {
  const f = await fixture();
  try {
    let lib = new Library(f.data);
    await lib.ready;
    assert.equal((await lib.list()).total, 0);

    const r = await lib.addRoot(f.project);
    const all = await lib.list();
    assert.equal(all.total, 3);
    assert.equal(all.rootCounts[r.id], 3);
    assert.equal((await lib.list({ query: 'relatorio' })).total, 1);
    assert.equal((await lib.list({ type: 'images', rootId: r.id })).total, 1);
    assert.equal((await lib.list({ project: 'arvore' })).resolvedRootId, r.id);
    assert.equal((await lib.list({ pageSize: 1, page: 1 })).files.length, 1);
    assert.equal((await lib.list({ query: 'node_modules' })).total, 0);

    await lib.renameRoot(r.id, 'Design Principal');
    const renamed = await lib.list();
    assert.equal(renamed.roots[0].name, 'Design Principal');
    assert.equal(renamed.files[0].project, 'Design Principal');

    const image = all.files.find(x => x.ext === 'png');
    const p = await lib.preview(image.id, true);
    assert.equal(p.kind, 'image');
    assert.equal(p.mime, 'image/png');

    const md = all.files.find(x => x.ext === 'md');
    assert.equal((await lib.preview(md.id)).text, 'Olá mundo');

    const mdRes = await lib.readResource(md.id);
    assert.equal(mdRes.uri, 'library://file/' + md.id);
    assert.equal(mdRes.text, 'Olá mundo');

    const imgRes = await lib.readResource(image.id);
    assert.equal(imgRes.mimeType, 'image/png');
    assert.ok(imgRes.blob.length > 0);

    await lib.favoriteMany([md.id, image.id], true);
    assert.equal((await lib.list({ type: 'favorites' })).total, 2);

    // Default appearance includes English language, sidebar shortcut, and backward compatibility
    assert.deepEqual(await lib.getAppearance(), {
      theme: 'host',
      accent: 'auto',
      density: 'comfortable',
      lang: 'en',
      showFavoritesShortcut: true
    });
    await lib.setAppearance({ theme: 'dark', accent: '#3b82f6', density: 'compact', lang: 'pt-BR', showFavoritesShortcut: false });
    assert.deepEqual(await lib.getAppearance(), {
      theme: 'dark',
      accent: '#3b82f6',
      density: 'compact',
      lang: 'pt-BR',
      showFavoritesShortcut: false
    });
    await lib.setAppearance({ theme: 'light', accent: 'auto', density: 'comfortable', lang: 'es', showFavoritesShortcut: true });
    assert.equal((await lib.getAppearance()).lang, 'es');
    // Legacy appearance.json without lang or showFavoritesShortcut defaults cleanly
    await fs.writeFile(path.join(f.data, 'appearance.json'), JSON.stringify({ theme: 'dark', accent: 'auto', density: 'comfortable' }));
    assert.equal((await lib.getAppearance()).lang, 'en');
    assert.equal((await lib.getAppearance()).showFavoritesShortcut, true);

    await lib.favorite(image.id, false);
    assert.equal((await lib.list({ type: 'favorites' })).total, 1);

    lib = new Library(f.data);
    await lib.ready;
    assert.equal((await lib.list({ type: 'favorites' })).files[0].id, md.id);

    await assert.rejects(lib.safeFile('bad-id'));
    await assert.rejects(lib.addRoot(path.join(f.project, 'assets')));

    await lib.removeRoot(r.id);
    assert.equal((await lib.list()).total, 0);
    assert.equal(await fs.readFile(path.join(f.project, 'README.md'), 'utf8'), 'Olá mundo');
  } finally {
    await fs.rm(f.temp, { recursive: true, force: true });
  }
});

test('file substitution with symlink is rejected', async t => {
  const f = await fixture();
  try {
    const l = new Library(f.data);
    await l.addRoot(f.project);
    const x = (await l.list()).files.find(x => x.ext === 'md');
    await fs.unlink(x.path);
    try {
      await fs.symlink(path.join(f.temp, 'outside.txt'), x.path);
    } catch {
      t.skip('symlinks unavailable');
      return;
    }
    await assert.rejects(l.preview(x.id));
  } finally {
    await fs.rm(f.temp, { recursive: true, force: true });
  }
});

test('stdio protocol: initialization, entrypoints, resources, calls and non-UI guard', async () => {
  const f = await fixture();
  const l = new Library(f.data);
  await l.addRoot(f.project);
  const md = (await l.list()).files.find(x => x.ext === 'md');
  const script = fileURLToPath(new URL('../scripts/server.mjs', import.meta.url));
  const p = spawn(process.execPath, [script], {
    env: { ...process.env, PLUGIN_DATA: f.data },
    stdio: ['pipe', 'pipe', 'pipe']
  });
  let next = 0;
  const pending = new Map();
  const notifications = [];
  const rl = createInterface({ input: p.stdout });
  rl.on('line', line => {
    const m = JSON.parse(line);
    if (m.id === undefined && m.method) {
      notifications.push(m.method);
      return;
    }
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  });
  const call = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++next;
      const timer = setTimeout(() => reject(Error('timeout ' + method)), 4000);
      pending.set(id, m => {
        clearTimeout(timer);
        resolve(m);
      });
      p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });

  try {
    const init = await call('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'test', version: '1' }
    });
    assert.equal(init.result.serverInfo.name, 'antigravity-library');
    assert.equal(init.result.serverInfo.version, '0.5.0');
    assert.equal(init.result.capabilities.tools.listChanged, true);
    assert.equal((await call('tools/list')).result.tools.length, 2);
    assert.equal((await call('tools/call', { name: 'list_files', arguments: {} })).result.isError, true);

    await call('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: { extensions: { 'io.modelcontextprotocol/ui': { mimeTypes: ['text/html;profile=mcp-app'] } } },
      clientInfo: { name: 'test', version: '1' }
    });
    const tools = (await call('tools/list')).result.tools;
    assert.equal(tools.length, 13);
    assert.equal(tools[0].name, 'open_library');
    assert.equal(tools[0]._meta['com.google.antigravity/ui'].entrypoints[0].type, 'global');
    assert.equal(tools[0]._meta['com.google.antigravity/ui'].entrypoints[0].title, 'Library');
    assert.equal(tools[1].name, 'open_favorites');
    assert.equal(tools[1]._meta['com.google.antigravity/ui'].entrypoints[0].title, 'Favorites');
    assert.deepEqual(tools[2]._meta.ui.visibility, ['app']);

    const templates = (await call('resources/templates/list')).result.resourceTemplates;
    assert.equal(templates.length, 1);
    assert.equal(templates[0].uriTemplate, 'library://file/{id}');

    const resource = (await call('resources/read', { uri: 'ui://antigravity-library/library.html' })).result.contents[0];
    assert.equal(resource.mimeType, 'text/html;profile=mcp-app');
    assert.equal(resource._meta.ui.prefersBorder, false);
    assert.match(resource.text, /ui\/initialize/);

    const fileRes = (await call('resources/read', { uri: 'library://file/' + md.id })).result.contents[0];
    assert.equal(fileRes.text, 'Olá mundo');

    assert.equal((await call('tools/call', { name: 'list_files', arguments: { type: 'images' } })).result.structuredContent.total, 1);
    assert.equal((await call('tools/call', { name: 'get_preview', arguments: { id: 'invalid' } })).result.isError, true);

    const openRes = await call('tools/call', { name: 'open_library', arguments: { type: 'images', query: 'logo' } });
    assert.equal(openRes.result.structuredContent.ready, true);
    assert.deepEqual(openRes.result.structuredContent.initialFilter, { type: 'images', query: 'logo' });

    const favRes = await call('tools/call', { name: 'open_favorites', arguments: {} });
    assert.deepEqual(favRes.result.structuredContent.initialFilter, { type: 'favorites' });

    // Toggle Favorites sidebar shortcut off -> emits tools/list_changed and hides open_favorites
    await call('tools/call', {
      name: 'set_appearance',
      arguments: { theme: 'host', accent: 'auto', density: 'comfortable', lang: 'en', showFavoritesShortcut: false }
    });
    assert.ok(notifications.includes('notifications/tools/list_changed'));
    const toolsHidden = (await call('tools/list')).result.tools;
    assert.equal(toolsHidden.length, 12);
    assert.equal(toolsHidden.some(t => t.name === 'open_favorites'), false);

    // Toggle back on -> restores open_favorites
    await call('tools/call', {
      name: 'set_appearance',
      arguments: { theme: 'host', accent: 'auto', density: 'comfortable', lang: 'en', showFavoritesShortcut: true }
    });
    const toolsRestored = (await call('tools/list')).result.tools;
    assert.equal(toolsRestored.length, 13);
    assert.equal(toolsRestored.some(t => t.name === 'open_favorites'), true);
  } finally {
    p.kill();
    rl.close();
    await fs.rm(f.temp, { recursive: true, force: true });
  }
});
