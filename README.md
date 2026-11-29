# Antigravity Library

A fast, zero-dependency local project and artifact library plugin for the **Google Antigravity App** (Windows), built on the **MCP Apps (SEP-1865)** specification.

Catalog your local project folders without copying files, browse images, documents, code, and media in a native Antigravity-themed interface, inspect files in a side drawer, and attach one or multiple files directly to your Antigravity chat context with a single click.

> **Disclaimer:** Independent open-source community project. Not affiliated with or endorsed by Google.

---

## Highlights

- **Deep Google Antigravity Integration**
  - **Sidebar & Side Pane Entrypoints:** Direct access to **Library** (`open_library`) and an optional **Favorites** (`open_favorites`) shortcut in both the left sidebar (`global`) and the conversation side pane `+` menu (`aux_pane`) — toggleable in **Settings & Appearance**.
  - **One-Click Chat Context Attachment:** Uses `ui/update-model-context` with `resource_link` (`library://file/{id}`) so you can attach one or multiple files to your next prompt without exposing your entire disk to the model.
  - **Ask the Agent / New Conversation:** Send a file directly to the active conversation or launch a new background conversation (`com.google.antigravity/message` with `target: "new"`).
  - **Open in Antigravity:** Open workspace files directly in an Antigravity side-pane file tab (`com.google.antigravity/toggle-aux-pane`).
  - **Agent-Driven Filtering:** Ask the agent to open the library filtered by query, category, project, or sort order (`open_library` accepts optional `query`, `type`, `project`, and `sort` arguments).
  - **Native Host Theming:** Automatically adopts Antigravity's light/dark theme and CSS custom properties (`--color-background-*`, `--color-text-*`, `--color-border-*`, `--color-ring-*`, `--font-sans`) with seamless `prefersBorder: false` framing.

- **Modern, Clean & Fast UI**
  - **Docked Inspector Drawer:** Click any file to preview it in a right-hand inspector without losing your place in the grid or list (automatically adapts into a slide-over sheet in the narrow conversation side pane).
  - **Rich, Safe Previews:**
    - **Images (PNG, JPG, GIF, WebP, AVIF, BMP, ICO, SVG):** Checkerboard transparency backdrop, native dimensions readout, and **Fit / 100%** zoom toggle. Large images are safely downscaled via Windows PowerShell thumbnailing.
    - **Markdown (`.md`):** Toggle between **Formatted** (safe DOM-only renderer, zero `innerHTML`) and **Raw Code** with line numbers.
    - **Code & Text:** Syntax-clean monospace view with line numbers and 1-click content copy (first 64 KiB).
  - **Multi-Select & Batch Actions:** Hover checkboxes (`Ctrl+Click` / `Shift+Click`) with a floating action bar to batch-attach files to chat, batch-favorite, or copy paths.
  - **Project Management:** Per-project file counts in the sidebar, inline project alias renaming (without renaming folders on disk), and 2-step safe removal.
  - **Multilingual UI & Language Switcher:** Defaults to **English**, with instant switching to **Português (Brasil)** and **Español** directly from the top bar or Settings, persisted in `PLUGIN_DATA/appearance.json`.
  - **Appearance Customization:** Override theme (Host / Light / Dark), pick an accent color (Auto, presets, or custom `#RRGGBB`), and switch between **Comfortable** and **Compact** density — persisted in `PLUGIN_DATA/appearance.json`.

---

## Requirements

- **Google Antigravity App** `2.34.0+` with **MCP Apps** enabled.
- **Antigravity CLI (`agy`)** available on `PATH` for validation and installation.
- **Windows** with **Windows PowerShell 5.1** (used for the native folder picker, large image thumbnails, and Windows Explorer integration).
- **Node.js 18+** (tested on Node.js 22; Antigravity also falls back to its bundled Node.js runtime).
- **Zero npm dependencies** and **no API keys required**.

> **Note:** MCP Apps UI rendering is supported in the **Antigravity App**, not in the legacy Antigravity IDE or CLI. On non-UI clients, private catalog tools are automatically disabled and only the public entrypoint tools remain visible.

---

## Installation

1. Clone this repository:

```powershell
git clone https://github.com/edsonos/antigravity-library.git
cd antigravity-library
```

2. Validate and install the plugin with the Antigravity CLI:

```powershell
agy plugin validate --strict .
agy plugin install .
agy plugin list
```

3. Open the **Antigravity App**, go to **Customizations > Installed**, and confirm **Antigravity Library** and its MCP server `library` are enabled.
4. Open **Plugins > Library** or **Plugins > Favorites** from the left sidebar (or from the `+` menu in any conversation's side pane).
5. Click **Add folder** to register one or more local project folders. Use the top-bar language selector (`EN` / `PT-BR` / `ES`) at any time to switch languages.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `/` or `Ctrl + K` | Focus search input |
| `↑` `↓` `←` `→` | Step through files and update the inspector live |
| `Enter` / `Space` | Inspect focused file |
| `F` | Toggle favorite on the inspected file |
| `G` / `L` | Switch between Grid and List views |
| `Ctrl + Click` / `Shift + Click` | Multi-select files for batch actions |
| `Esc` | Close menus/dialogs, clear selection, or close inspector |

---

## Architecture & Project Structure

```text
antigravity-library/
├── plugin.json              # Antigravity plugin manifest (name, logo, suggested prompts)
├── mcp_config.json          # Local MCP stdio server definition (${PLUGIN_ROOT})
├── ui.html                  # Self-contained MCP App UI (zero external assets, CSP-safe)
├── assets/
│   └── logo.svg             # Minimal monochrome SVG icon (light/dark adaptive)
├── scripts/
│   ├── server.mjs           # MCP JSON-RPC/stdio server (tools, resources, templates)
│   ├── library.mjs          # Local indexer, search, favorites, previews, resource reader
│   ├── pick-folder.ps1      # Native Windows folder picker dialog
│   └── thumbnail.ps1        # Windows GDI+ image downscaler for large images
├── tests/
│   └── library.test.mjs     # Automated Node.js unit & stdio protocol test suite
├── package.json             # Zero-dependency scripts (test, validate)
├── CHANGELOG.md             # Version history
└── LICENSE                  # MIT License
```

### MCP Protocol Surface

- **Public Entrypoint Tools:**
  - `open_library({ query?, type?, project?, sort? })` — Entrypoints: `global` ("Library"), `aux_pane` ("Library")
  - `open_favorites()` — Entrypoints: `global` ("Favorites"), `aux_pane` ("Favorites")
- **App-Only Tools (`visibility: ["app"]`):**
  - `list_files`, `pick_folder`, `rename_folder`, `remove_folder`, `set_favorite`, `set_favorites_batch`, `get_preview`, `reveal_file`, `open_external`, `get_appearance`, `set_appearance`
- **Resources & Resource Templates:**
  - `ui://antigravity-library/library.html` (`text/html;profile=mcp-app`, `prefersBorder: false`)
  - `library://file/{id}` — On-demand safe reader used when files are attached via `updateModelContext`.

---

## Security & Privacy Model

- **100% Local, Zero Network Calls:** No telemetry, no cloud sync, no external CDNs, and no outbound network requests.
- **Explicit Folder Opt-In:** The plugin never scans your disk automatically, never inspects private Antigravity caches, and rejects drive roots, user home directories, UNC network shares, and overlapping roots.
- **Symlink & Path-Traversal Defense:** Every file access re-verifies `fs.realpath` and `fs.lstat` against the registered root directory. Symlinks and redirected paths are rejected.
- **Secret & Build Artifact Filtering:** Automatically skips dotfiles, `.env*`, `credentials*`, `secret*`, SSH private keys, `service-account*`, `node_modules`, `dist`, `build`, `vendor`, `__pycache__`, `venv`, and similar folders. *(As a best practice, only register folders you intend to catalog.)*
- **Safe PowerShell Execution:** PowerShell scripts are fixed bundled files invoked via `-EncodedCommand` with user paths passed strictly through environment variables — never interpolated into source code and never modifying execution policy.
- **Conservative Index Limits:** Up to 40 registered roots, 12,000 indexed files, 70,000 examined entries, 24 folder levels, or ~18 seconds per scan.
- **Non-Destructive:** Removing or renaming a folder in the library only updates `PLUGIN_DATA/library.json` and never modifies or deletes files on disk.

---

## Development & Testing

### Run the automated test suite

```powershell
node --test tests/library.test.mjs
```

### Validate the plugin manifest

```powershell
agy plugin validate --strict .
```

### Preview the UI standalone (Demo Mode)

Open `ui.html` directly in any modern browser to explore the full interface with fictional demo data (never touches the local filesystem).

---

## License

Released under the [MIT License](LICENSE).
