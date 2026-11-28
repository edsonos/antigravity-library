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
    'Abre a interface local da biblioteca de projetos e artefatos, opcionalmente filtrada por busca, categoria, projeto ou ordenação, sem enviar lista de arquivos ao modelo.',
  inputSchema: schema({
    query: { type: 'string', description: 'Termo opcional de busca inicial.' },
    type: {
      type: 'string',
      enum: ['all', 'images', 'documents', 'spreadsheets', 'presentations', 'media', 'code', 'archives', 'favorites'],
      description: 'Categoria inicial opcional.'
    },
    project: { type: 'string', description: 'Nome ou ID opcional do projeto.' },
    sort: { type: 'string', enum: ['modified', 'name', 'size'], description: 'Ordenação inicial opcional.' }
  }),
  annotations: { readOnlyHint: true },
  _meta: {
    ui: { resourceUri: uri },
    'com.google.antigravity/ui': {
      entrypoints: [
        { type: 'global', title: 'Biblioteca' },
        { type: 'aux_pane', title: 'Biblioteca' }
      ]
    }
  }
};

const openFavoritesTool = {
  name: 'open_favorites',
  description: 'Abre a biblioteca local diretamente nos arquivos favoritos, sem enviar lista de arquivos ao modelo.',
  inputSchema: schema(),
  annotations: { readOnlyHint: true },
  _meta: {
    ui: { resourceUri: uri },
    'com.google.antigravity/ui': {
      entrypoints: [
        { type: 'global', title: 'Favoritos' },
        { type: 'aux_pane', title: 'Favoritos' }
      ]
    }
  }
};

const publicTools = [openLibraryTool, openFavoritesTool];

const appTools = [
  helper(
    'list_files',
    'Lista metadados locais das pastas cadastradas.',
    schema({ query: str, rootId: str, project: str, type: str, sort: str, page: num, pageSize: num, refresh: bool })
  ),
  helper('pick_folder', 'Abre um seletor nativo de pastas, exigindo escolha do usuario.', schema({ name: str }), false),
  helper(
    'rename_folder',
    'Altera o nome exibido de uma pasta cadastrada na biblioteca, sem renomear a pasta no disco.',
    schema({ id: str, name: str }, ['id', 'name']),
    false
  ),
  helper('remove_folder', 'Remove somente o cadastro da pasta, sem apagar arquivos.', schema({ id: str }, ['id']), false),
  helper('set_favorite', 'Altera um favorito local.', schema({ id: str, value: bool }, ['id', 'value']), false),
  helper(
    'set_favorites_batch',
    'Altera favoritos em lote.',
    schema({ ids: { type: 'array', items: str }, value: bool }, ['ids', 'value']),
    false
  ),
  helper('get_preview', 'Retorna previa de um arquivo catalogado.', schema({ id: str, small: bool }, ['id'])),
  helper('reveal_file', 'Localiza o arquivo no Explorer do Windows.', schema({ id: str }, ['id']), false),
  helper('open_external', 'Solicita abertura de documento ou midia no Windows.', schema({ id: str }, ['id']), false),
  helper('get_appearance', 'Le as preferencias visuais locais.', schema()),
  helper(
    'set_appearance',
    'Salva as preferencias visuais locais.',
    schema(
      {
        theme: { type: 'string', enum: ['host', 'light', 'dark'] },
        accent: { type: 'string', pattern: '^(auto|#[0-9a-fA-F]{6})$' },
        density: { type: 'string', enum: ['comfortable', 'compact'] }
      },
      ['theme', 'accent', 'density']
    ),
    false
  )
];

const allTools = [...publicTools, ...appTools];
let supportsUi = false;

const response = (data, text = 'Operacao concluida na biblioteca.') => ({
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
      'Antigravity Library: abra a Biblioteca no menu Plugins ou no painel lateral do Antigravity.'
    );
  }
  if (name === 'open_favorites') {
    return response(
      { ready: true, initialFilter: { type: 'favorites' } },
      'Antigravity Library: favoritos abertos na Biblioteca.'
    );
  }
  if (!supportsUi) throw Error('As operacoes de arquivos exigem um cliente MCP Apps.');
  switch (name) {
    case 'get_appearance':
      return response(await lib.getAppearance());
    case 'set_appearance':
      return response(await lib.setAppearance(a));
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
      throw Error('Ferramenta desconhecida.');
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
          capabilities: { tools: {}, resources: {} },
          serverInfo: { name: 'antigravity-library', version: '0.3.0' }
        };
        break;
      case 'ping':
        result = {};
        break;
      case 'tools/list':
        result = { tools: supportsUi ? allTools : publicTools };
        break;
      case 'resources/list':
        result = {
          resources: [
            {
              uri,
              name: 'Antigravity Library',
              mimeType: 'text/html;profile=mcp-app',
              description: 'Interface local da biblioteca de projetos e artefatos.',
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
              name: 'Arquivo da Biblioteca',
              description: 'Lê um arquivo catalogado e anexado ao contexto pelo usuário.',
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
