<div align="center">

<img src="assets/logo.svg" alt="Antigravity Library logo" width="76" height="76" />

# Antigravity Library

**A fast, local-first project & artifact gallery plugin for Google Antigravity — with an inspector drawer, multilingual UI, and one-click chat context attachment.**

<p>
  <strong>🌐 English</strong> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.es.md">Español</a>
</p>

<p>
  <img src="https://img.shields.io/badge/version-0.5.0-3b82f6?style=flat-square" alt="Version 0.5.0" />
  <img src="https://img.shields.io/badge/MCP%20Apps-SEP--1865-6366f1?style=flat-square" alt="MCP Apps SEP-1865" />
  <img src="https://img.shields.io/badge/dependencies-0-10b981?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/platform-Windows-0078d4?style=flat-square" alt="Windows" />
  <img src="https://img.shields.io/badge/license-MIT-64748b?style=flat-square" alt="MIT License" />
</p>

<p>
  <a href="https://htmlpreview.github.io/?https://github.com/edsonos/antigravity-library/blob/main/docs/index.html">
    <img src="https://img.shields.io/badge/%E2%96%B6%20Launch%20Interactive%20Simulator-3b82f6?style=for-the-badge" alt="Launch Interactive Simulator" />
  </a>
  <a href="#-quick-installation">
    <img src="https://img.shields.io/badge/Install%20Plugin-1f2329?style=for-the-badge" alt="Install Plugin" />
  </a>
</p>

<br />

<img src="assets/preview.png" alt="Antigravity Library gallery interface preview" width="100%" />

<sub><em>Antigravity Library gallery view running in demo mode — featuring sidebar navigation, semantic file-type cards, quick language switcher, and native dark theme.</em></sub>

</div>

---

> **Disclaimer:** Independent open-source community project. Not affiliated with or endorsed by Google.

## ✨ Why Antigravity Library?

Stop hunting through Windows Explorer windows just to feed a mockup, spec, or code snippet into your AI session. **Antigravity Library** catalogs your local project folders **without copying files** and embeds a sleek, native-feeling gallery directly inside the **Google Antigravity App**.

| Capability | What it does |
| :--- | :--- |
| **📎 Attach to Chat (1-Click)** | Uses MCP Apps `ui/update-model-context` + `library://file/{id}` resource links to attach one or multiple files to your next prompt — without exposing your entire disk to the model. |
| **✨ Ask Agent / New Chat** | Send any file straight to the active conversation or spawn a new background conversation (`target: "new"`) via `ui/message`. |
| **📂 Sidebar & Side Pane** | Opens full-page from Antigravity's left sidebar (`Library` + optional toggleable `Favorites` shortcut) or compactly inside any conversation's side pane. |
| **🔍 Docked Inspector Drawer** | Preview images (with checkerboard transparency, dimensions, and Fit/100% zoom), formatted or raw Markdown, and line-numbered code without blocking the grid. |
| **⚡ Multi-Select & Shortcuts** | Select multiple files (`Ctrl+Click` / `Shift+Click`) for batch chat attachment, batch favorites, or copying paths; navigate effortlessly with keyboard shortcuts. |
| **🌐 Multilingual & Native Theme** | Defaults to **English** with instant switching to **Português (Brasil)** and **Español**. Syncs live with Antigravity's light/dark theme tokens or custom accent colors. |

---

## 🎮 Interactive Simulator

Want to test the gallery, search, inspector drawer, Markdown preview, multi-select, appearance customization, and language switcher before installing?

- **Online (zero setup):** [**Launch Interactive Simulator**](https://htmlpreview.github.io/?https://github.com/edsonos/antigravity-library/blob/main/docs/index.html)
- **GitHub Pages (when enabled on `main` / `/docs`):** `https://edsonos.github.io/antigravity-library/`
- **Local:** Clone the repository and open [`ui.html`](ui.html) directly in any modern browser.

> The simulator runs 100% in-browser using fictional demo data and never touches your local filesystem.

---

## 🚀 Quick Installation

### Requirements

- **Google Antigravity App** `2.34.0+` with **MCP Apps** enabled
- **Antigravity CLI (`agy`)** available on `PATH`
- **Windows** with **Windows PowerShell 5.1** (native folder picker, large image thumbnails, Explorer integration)
- **Node.js 18+** (zero npm packages, no API keys required)

### Install in 3 commands

```powershell
git clone https://github.com/edsonos/antigravity-library.git
cd antigravity-library
agy plugin validate --strict .
agy plugin install .
```

1. Open **Antigravity App → Customizations → Installed** and verify **Antigravity Library** and its MCP server `library` are enabled.
2. Open **Plugins → Library** (or **Favorites**) from the left sidebar, or from the `+` menu in any conversation's side pane.
3. Click **Add folder** to register one or more local project folders.

> **Tip:** You can toggle the dedicated **Favorites** sidebar shortcut on or off anytime in **Settings & Appearance** (emits `notifications/tools/list_changed`).

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `/` or `Ctrl + K` | Focus search bar |
| `↑` `↓` `←` `→` | Step through files and update the inspector live |
| `Enter` / `Space` | Inspect focused file |
| `F` | Toggle favorite on the inspected file |
| `G` / `L` | Switch between **Grid** and **List** views |
| `Ctrl + Click` / `Shift + Click` | Multi-select files for batch actions |
| `Esc` | Close menus/dialogs, clear selection, or close inspector |

---

## 🔒 Security & Privacy by Design

- **100% Local, Zero Network:** No telemetry, no external CDNs, no cloud sync, no outbound requests.
- **Explicit Opt-In Roots:** Never scans your disk automatically; blocks drive roots, user home directories, UNC shares, and overlapping roots.
- **Symlink & Path-Traversal Guards:** Every file read re-verifies `fs.realpath` and `fs.lstat` against the registered root.
- **Automatic Secret Filtering:** Skips dotfiles, `.env*`, `credentials*`, `secret*`, SSH private keys, `service-account*`, `node_modules`, `dist`, `build`, `vendor`, `__pycache__`, and `venv`.
- **Safe PowerShell Execution:** Bundled fixed scripts invoked via `-EncodedCommand` with paths passed strictly through environment variables.
- **Non-Destructive:** Renaming or removing a folder only updates `PLUGIN_DATA/library.json` — never touches your files on disk.

---

<details>
<summary><strong>📐 Architecture & MCP Protocol Surface</strong></summary>

```text
antigravity-library/
├── plugin.json              # Antigravity plugin manifest
├── mcp_config.json          # Local MCP stdio server definition (${PLUGIN_ROOT})
├── ui.html                  # Self-contained MCP App UI (CSP-safe, zero external assets)
├── docs/index.html          # Standalone interactive browser simulator
├── assets/
│   ├── logo.svg             # Minimal monochrome SVG icon (light/dark adaptive)
│   └── preview.png          # Gallery preview screenshot
├── scripts/
│   ├── server.mjs           # MCP JSON-RPC/stdio server (tools, resources, templates)
│   ├── library.mjs          # Local indexer, search, favorites, previews, resource reader
│   ├── pick-folder.ps1      # Native Windows folder picker
│   └── thumbnail.ps1        # Windows GDI+ image downscaler
└── tests/
    └── library.test.mjs     # Automated Node.js unit & stdio protocol tests
```

- **Public Entrypoint Tools:** `open_library({ query?, type?, project?, sort? })`, `open_favorites()` (optional, controlled by `showFavoritesShortcut`)
- **App-Only Tools (`visibility: ["app"]`):** `list_files`, `pick_folder`, `rename_folder`, `remove_folder`, `set_favorite`, `set_favorites_batch`, `get_preview`, `reveal_file`, `open_external`, `get_appearance`, `set_appearance`
- **Resources & Templates:** `ui://antigravity-library/library.html` (`prefersBorder: false`) and `library://file/{id}`

</details>

## 🧪 Development & Testing

```powershell
# Run automated unit & stdio protocol tests
node --test tests/library.test.mjs

# Strict plugin manifest validation
agy plugin validate --strict .
```

See [CHANGELOG.md](CHANGELOG.md) for the full release history.

---

## 📄 License

Released under the [MIT License](LICENSE).
