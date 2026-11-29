<div align="center">

<img src="assets/logo.svg" alt="Logo de Antigravity Library" width="76" height="76" />

# Antigravity Library

**Un plugin local-first, rápido y moderno de galería de proyectos y artefactos para Google Antigravity — con inspector lateral, interfaz multilingüe y adjunto al chat en 1 clic.**

<p>
  <a href="README.md">English</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <strong>🌐 Español</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/versi%C3%B3n-0.5.0-3b82f6?style=flat-square" alt="Versión 0.5.0" />
  <img src="https://img.shields.io/badge/MCP%20Apps-SEP--1865-6366f1?style=flat-square" alt="MCP Apps SEP-1865" />
  <img src="https://img.shields.io/badge/dependencias-0-10b981?style=flat-square" alt="Cero Dependencias" />
  <img src="https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/plataforma-Windows-0078d4?style=flat-square" alt="Windows" />
  <img src="https://img.shields.io/badge/licencia-MIT-64748b?style=flat-square" alt="Licencia MIT" />
</p>

<p>
  <a href="https://htmlpreview.github.io/?https://github.com/edsonos/antigravity-library/blob/main/docs/index.html">
    <img src="https://img.shields.io/badge/%E2%96%B6%20Abrir%20Simulador%20Interactivo-3b82f6?style=for-the-badge" alt="Abrir Simulador Interactivo" />
  </a>
  <a href="#-instalaci%C3%B3n-r%C3%A1pida">
    <img src="https://img.shields.io/badge/Instalar%20Plugin-1f2329?style=for-the-badge" alt="Instalar Plugin" />
  </a>
</p>

<br />

<img src="assets/preview.png" alt="Vista previa de la galería Antigravity Library" width="100%" />

<sub><em>Vista de galería de Antigravity Library en modo de demostración — con navegación lateral, tarjetas con colores semánticos por tipo, selector rápido de idioma y tema oscuro nativo.</em></sub>

</div>

---

> **Aviso:** Proyecto independiente y open-source de la comunidad. No está afiliado ni respaldado por Google.

## ✨ ¿Por qué Antigravity Library?

Deja de buscar entre ventanas del Explorador de Windows para llevar un diseño, documento o fragmento de código a tu conversación. **Antigravity Library** cataloga tus carpetas locales **sin copiar archivos** e integra una galería nativa directamente dentro de **Google Antigravity App**.

| Función | Qué hace |
| :--- | :--- |
| **📎 Adjuntar al Chat (1 clic)** | Usa `ui/update-model-context` + `library://file/{id}` para adjuntar uno o varios archivos a tu próximo mensaje sin exponer todo el disco al modelo. |
| **✨ Preguntar al Agente / Nuevo Chat** | Envía cualquier archivo a la conversación actual o inicia una nueva conversación en segundo plano (`target: "new"`). |
| **📂 Barra Lateral & Panel Lateral** | Se abre a pantalla completa desde la barra lateral izquierda (`Library` + acceso directo opcional `Favorites`) o en formato compacto en el panel lateral del chat. |
| **🔍 Inspector Lateral (Drawer)** | Previsualiza imágenes (con fondo ajedrezado para transparencias, dimensiones y zoom Ajustar/100%), Markdown formateado o código y texto con números de línea sin bloquear la galería. |
| **⚡ Selección Múltiple & Atajos** | Selecciona varios archivos (`Ctrl+Click` / `Shift+Click`) para adjuntar en lote, marcar favoritos o copiar rutas; navega con atajos de teclado. |
| **🌐 Multilingüe & Tema Nativo** | Por defecto en **English**, con cambio instantáneo a **Português (Brasil)** y **Español**. Sincroniza con el tema claro/oscuro de Antigravity. |

---

## 🎮 Simulador Interactivo

¿Quieres probar la galería, búsqueda, inspector lateral, vista previa de Markdown, selección múltiple, apariencia y selector de idioma antes de instalar?

- **En línea (sin instalación):** [**Abrir Simulador Interactivo**](https://htmlpreview.github.io/?https://github.com/edsonos/antigravity-library/blob/main/docs/index.html)
- **GitHub Pages (al activar en `main` / `/docs`):** `https://edsonos.github.io/antigravity-library/`
- **Local:** Clona el repositorio y abre [`ui.html`](ui.html) directamente en cualquier navegador moderno.

> El simulador funciona 100% en el navegador con datos ficticios y nunca accede a tus archivos locales.

---

## 🚀 Instalación Rápida

### Requisitos

- **Google Antigravity App** `2.34.0+` con **MCP Apps** habilitado
- **CLI de Antigravity (`agy`)** disponible en `PATH`
- **Windows** con **Windows PowerShell 5.1** (selector nativo de carpetas, miniaturas de imágenes grandes e integración con el Explorador)
- **Node.js 18+** (cero paquetes npm, sin claves de API)

### Instala en 3 comandos

```powershell
git clone https://github.com/edsonos/antigravity-library.git
cd antigravity-library
agy plugin validate --strict .
agy plugin install .
```

1. Abre **Antigravity App → Customizations → Installed** y verifica que **Antigravity Library** y su servidor MCP `library` estén habilitados.
2. Abre **Plugins → Library** (o **Favorites**) en la barra lateral izquierda o desde el menú `+` del panel lateral de una conversación.
3. Haz clic en **Add folder** para registrar tus carpetas de proyectos.
4. Usa el selector `EN / PT-BR / ES` en la barra superior o **Settings & Appearance** para cambiar el idioma a **Español** y activar o desactivar el acceso directo **Favorites**.

---

## ⌨️ Atajos de Teclado

| Atajo | Acción |
| :--- | :--- |
| `/` o `Ctrl + K` | Enfocar barra de búsqueda |
| `↑` `↓` `←` `→` | Navegar por los archivos actualizando el inspector en vivo |
| `Enter` / `Espacio` | Inspeccionar archivo enfocado |
| `F` | Marcar/quitar favorito del archivo abierto |
| `G` / `L` | Cambiar entre vista **Cuadrícula** y **Lista** |
| `Ctrl + Click` / `Shift + Click` | Selección múltiple para acciones en lote |
| `Esc` | Cerrar menús/diálogos, limpiar selección o cerrar inspector |

---

## 🔒 Seguridad y Privacidad

- **100% Local, Cero Red:** Sin telemetría, sin CDNs externos, sin nube ni peticiones salientes.
- **Carpetas Opt-In:** Nunca escanea tu disco automáticamente; bloquea raíces de unidad, carpeta de usuario, recursos de red y carpetas solapadas.
- **Protección contra Symlinks y Path Traversal:** Cada lectura verifica `fs.realpath` y `fs.lstat` dentro de la carpeta registrada.
- **Filtrado Automático de Secretos:** Omite archivos ocultos, `.env*`, `credentials*`, `secret*`, claves SSH, `service-account*`, `node_modules`, `dist`, `build`, `vendor`, `__pycache__` y `venv`.
- **No Destructivo:** Renombrar o quitar una carpeta solo actualiza `PLUGIN_DATA/library.json` — nunca toca tus archivos reales.

---

## 🧪 Desarrollo y Pruebas

```powershell
# Ejecutar pruebas unitarias y de protocolo MCP stdio
node --test tests/library.test.mjs

# Validación estricta del manifiesto del plugin
agy plugin validate --strict .
```

Consulta [CHANGELOG.md](CHANGELOG.md) para el historial completo de versiones.

---

## 📄 Licencia

Publicado bajo la [Licencia MIT](LICENSE).
