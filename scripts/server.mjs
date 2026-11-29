import { createInterface } from 'node:readline';
import fs from 'node:fs/promises';
import { Library } from './library.mjs';

const lib = new Library();
lib.ready.catch(e => console.error('Antigravity Library:', e.message));

const uri = 'ui://antigravity-library/library.html';
const fileUriPrefix = 'library://file/';
const schema = (properties = {}, required = []) => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false
});
const str = { type: 'string' };
const bool = { type: 'boolean' };
const num = { type: 'integer' };

const appMeta = { ui: { resourceUri: uri, visibility: ['app'] } };
const helper = (name, description, inputSchema, readOnlyHint = true) => ({
  name,
  description,
  inputSchema,
  annotations: { readOnlyHint, destructiveHint: false, openWorldHint: false },
  _meta: appMeta
});

const openLibraryTool = {
  name: 'open_library',
  description:
    'Opens the local project and artifact library UI, optionally filtered by query, category, project, or sort order, without sending the file list to the model.',
  inputSchema: schema({
    query: { type: 'string', description: 'Optional initial search query.' },
    type: {
      type: 'string',
      enum: ['all', 'images', 'documents', 'spreadsheets', 'presentations', 'media', 'code', 'archives', 'favorites'],
      description: 'Optional initial category filter.'
    },
    project: { type: 'string', description: 'Optional project name or folder ID.' },
    sort: { type: 'string', enum: ['modified', 'name', 'size'], description: 'Optional initial sort order.' }
  }),
  annotations: { readOnlyHint: true },
  _meta: {
    ui: { resourceUri: uri },
    'com.google.antigravity/ui': {
      entrypoints: [
        { type: 'global', title: 'Library' },
        { type: 'aux_pane', title: 'Library' }
      ]
    }
  }
};

const openFavoritesTool = {
  name: 'open_favorites',
  description: 'Opens the local library directly filtered to favorite files, without sending the file list to the model.',
  inputSchema: schema(),
  annotations: { readOnlyHint: true },
  _meta: {
    ui: { resourceUri: uri },
    'com.google.antigravity/ui': {
      entrypoints: [
        { type: 'global', title: 'Favorites' },
        { type: 'aux_pane', title: 'Favorites' }
      ]
    }
  }
};

const publicTools = [openLibraryTool, openFavoritesTool];

const appTools = [
  helper(
    'list_files',
    'Lists local file metadata from registered folders.',
    schema({ query: str, rootId: str, project: str, type: str, sort: str, page: num, pageSize: num, refresh: bool })
  ),
  helper('pick_folder', 'Opens a native folder picker dialog requiring user selection.', schema({ name: str }), false),
  helper(
    'rename_folder',
    'Updates the display alias of a registered folder in the library without renaming it on disk.',
    schema({ id: str, name: str }, ['id', 'name']),
    false
  ),
  helper('remove_folder', 'Removes only the folder registration without deleting any files.', schema({ id: str }, ['id']), false),
  helper('set_favorite', 'Toggles a local favorite.', schema({ id: str, value: bool }, ['id', 'value']), false),
  helper(
    'set_favorites_batch',
    'Updates favorites in batch.',
    schema({ ids: { type: 'array', items: str }, value: bool }, ['ids', 'value']),
    false
  ),
  helper('get_preview', 'Returns a preview for a cataloged file.', schema({ id: str, small: bool }, ['id'])),
  helper('reveal_file', 'Reveals the file in Windows Explorer.', schema({ id: str }, ['id']), false),
  helper('open_external', 'Requests opening a document or media file in Windows.', schema({ id: str }, ['id']), false),
  helper('get_appearance', 'Reads local appearance and language preferences.', schema()),
  helper(
    'set_appearance',
    'Saves local appearance and language preferences.',
    schema(
      {
        theme: { type: 'string', enum: ['host', 'light', 'dark'] },
        accent: { type: 'string', pattern: '^(auto|#[0-9a-fA-F]{6})$' },
        density: { type: 'string', enum: ['comfortable', 'compact'] },
        lang: { type: 'string', enum: ['en', 'pt-BR', 'es'] },
        showFavoritesShortcut: { type: 'boolean' }
      },
      ['theme', 'accent', 'density']
    ),
    false
  )
];

let supportsUi = false;

async function getPublicTools() {
  const appearance = await lib.getAppearance().catch(() => ({ showFavoritesShortcut: true }));
  return appearance.showFavoritesShortcut !== false ? [openLibraryTool, openFavoritesTool] : [openLibraryTool];
}

const response = (data, text = 'Operation completed in Antigravity Library.') => ({
  content: [{ type: 'text', text }],
  structuredContent: data
});

function sanitizeFilter(a = {}) {
  const out = {};
  if (typeof a.query === 'string' && a.query.trim()) out.query = a.query.trim().slice(0, 200);
  if (
    typeof a.type === 'string' &&
    ['all', 'images', 'documents', 'spreadsheets', 'presentations', 'media', 'code', 'archives', 'favorites'].includes(a.type)
  ) {
    out.type = a.type;
  }
  if (typeof a.project === 'string' && a.project.trim()) out.project = a.project.trim().slice(0, 120);
  if (typeof a.sort === 'string' && ['modified', 'name', 'size'].includes(a.sort)) out.sort = a.sort;
  return out;
}

async function call(name, a) {
  if (name === 'open_library') {
    const initialFilter = sanitizeFilter(a);
    return response(
      { ready: true, initialFilter },
      'Antigravity Library: open Library from the Plugins sidebar or the conversation side pane.'
    );
  }
  if (name === 'open_favorites') {
    return response(
      { ready: true, initialFilter: { type: 'favorites' } },
      'Antigravity Library: Favorites opened in Library.'
    );
  }
  if (!supportsUi) throw Error('File operations require an MCP Apps client.');
  switch (name) {
    case 'get_appearance':
      return response(await lib.getAppearance());
    case 'set_appearance': {
      const prev = await lib.getAppearance().catch(() => ({ showFavoritesShortcut: true }));
      const saved = await lib.setAppearance(a);
      if (prev.showFavoritesShortcut !== saved.showFavoritesShortcut) {
        send({ jsonrpc: '2.0', method: 'notifications/tools/list_changed' });
      }
      return response(saved);
    }
    case 'list_files':
      return response(await lib.list(a));
    case 'pick_folder':
      return response(await lib.pickRoot(a.name));
    case 'rename_folder':
      return response(await lib.renameRoot(a.id, a.name));
    case 'remove_folder':
      return response(await lib.removeRoot(a.id));
    case 'set_favorite':
      return response(await lib.favorite(a.id, a.value));
    case 'set_favorites_batch':
      return response(await lib.favoriteMany(a.ids, a.value));
    case 'get_preview':
      return response(await lib.preview(a.id, a.small === true));
    case 'reveal_file':
      return response(await lib.locate(a.id));
    case 'open_external':
      return response(await lib.locate(a.id, true));
    default:
      throw Error('Unknown tool.');
  }
}

async function handle(m) {
  if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return;
  if (!Object.hasOwn(m, 'id')) return;
  const p = m.params || {};
  let result;
  try {
    switch (m.method) {
      case 'initialize':
        supportsUi = !!p.capabilities?.extensions?.['io.modelcontextprotocol/ui'];
        result = {
          protocolVersion: ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'].includes(p.protocolVersion)
            ? p.protocolVersion
            : '2025-11-25',
          capabilities: { tools: { listChanged: true }, resources: {} },
          serverInfo: { name: 'antigravity-library', version: '0.5.0' }
        };
        break;
      case 'ping':
        result = {};
        break;
      case 'tools/list': {
        const pub = await getPublicTools();
        result = { tools: supportsUi ? [...pub, ...appTools] : pub };
        break;
      }
      case 'resources/list':
        result = {
          resources: [
            {
              uri,
              name: 'Antigravity Library',
              mimeType: 'text/html;profile=mcp-app',
              description: 'Local project and artifact library UI.',
              _meta: { ui: { prefersBorder: false } }
            }
          ]
        };
        break;
      case 'resources/templates/list':
        result = {
          resourceTemplates: [
            {
              uriTemplate: 'library://file/{id}',
              name: 'Library File',
              description: 'Reads a cataloged file attached to chat context by the user.',
              mimeType: 'application/octet-stream'
            }
          ]
        };
        break;
      case 'resources/read':
        if (p.uri === uri) {
          result = {
            contents: [
              {
                uri,
                mimeType: 'text/html;profile=mcp-app',
                text: await fs.readFile(new URL('../ui.html', import.meta.url), 'utf8'),
                _meta: { ui: { prefersBorder: false } }
              }
            ]
          };
        } else if (typeof p.uri === 'string' && p.uri.startsWith(fileUriPrefix)) {
          const id = p.uri.slice(fileUriPrefix.length);
          const content = await lib.readResource(id);
          result = { contents: [content] };
        } else {
          return send({ jsonrpc: '2.0', id: m.id, error: { code: -32002, message: 'Resource not found' } });
        }
        break;
      case 'tools/call':
        try {
          result = await call(p.name, p.arguments || {});
        } catch (e) {
          result = { isError: true, content: [{ type: 'text', text: String(e.message || e) }] };
        }
        break;
      default:
        return send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Method not found' } });
    }
    send({ jsonrpc: '2.0', id: m.id, result });
  } catch (e) {
    send({ jsonrpc: '2.0', id: m.id, error: { code: -32603, message: String(e.message || e) } });
  }
}

function send(m) {
  process.stdout.write(JSON.stringify(m) + '\n');
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', line => {
  try {
    void handle(JSON.parse(line));
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
  }
});
