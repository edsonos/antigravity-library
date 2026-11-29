<div align="center">

<img src="assets/logo.svg" alt="Logo do Antigravity Library" width="76" height="76" />

# Antigravity Library

**Um plugin local-first, rápido e moderno de galeria de projetos e artefatos para o Google Antigravity — com inspetor lateral, interface multilíngue e anexo direto ao chat em 1 clique.**

<p>
  <a href="README.md">English</a> ·
  <strong>🌐 Português (Brasil)</strong> ·
  <a href="README.es.md">Español</a>
</p>

<p>
  <img src="https://img.shields.io/badge/vers%C3%A3o-0.5.0-3b82f6?style=flat-square" alt="Versão 0.5.0" />
  <img src="https://img.shields.io/badge/MCP%20Apps-SEP--1865-6366f1?style=flat-square" alt="MCP Apps SEP-1865" />
  <img src="https://img.shields.io/badge/depend%C3%AAncias-0-10b981?style=flat-square" alt="Zero Dependências" />
  <img src="https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/plataforma-Windows-0078d4?style=flat-square" alt="Windows" />
  <img src="https://img.shields.io/badge/licen%C3%A7a-MIT-64748b?style=flat-square" alt="Licença MIT" />
</p>

<p>
  <a href="https://htmlpreview.github.io/?https://github.com/edsonos/antigravity-library/blob/main/docs/index.html">
    <img src="https://img.shields.io/badge/%E2%96%B6%20Abrir%20Simulador%20Interativo-3b82f6?style=for-the-badge" alt="Abrir Simulador Interativo" />
  </a>
  <a href="#-instala%C3%A7%C3%A3o-r%C3%A1pida">
    <img src="https://img.shields.io/badge/Instalar%20Plugin-1f2329?style=for-the-badge" alt="Instalar Plugin" />
  </a>
</p>

<br />

<img src="assets/preview.png" alt="Prévia da interface da galeria Antigravity Library" width="100%" />

<sub><em>Interface da galeria Antigravity Library em modo de demonstração — com navegação lateral, cartões com cores semânticas por tipo, seletor rápido de idioma e tema escuro nativo.</em></sub>

</div>

---

> **Aviso:** Projeto independente e open-source da comunidade. Não é afiliado nem endossado pelo Google.

## ✨ Por que usar o Antigravity Library?

Chega de ficar caçando janelas do Explorador do Windows para enviar um mockup, documento ou trecho de código para o chat. O **Antigravity Library** cataloga suas pastas locais **sem copiar arquivos** e traz uma galeria rápida e nativa diretamente dentro do **Google Antigravity App**.

| Recurso | O que faz |
| :--- | :--- |
| **📎 Anexar ao Chat (1 clique)** | Usa `ui/update-model-context` + `library://file/{id}` para anexar um ou vários arquivos à próxima mensagem sem expor o restante do disco ao modelo. |
| **✨ Perguntar ao Agente / Novo Chat** | Envia qualquer arquivo direto para a conversa ativa ou inicia uma nova conversa em segundo plano (`target: "new"`). |
| **📂 Barra Lateral & Painel Lateral** | Abre em tela cheia pela barra lateral esquerda (`Library` + atalho opcional `Favorites`) ou de forma compacta no painel lateral de qualquer conversa. |
| **🔍 Inspetor Lateral (Drawer)** | Pré-visualize imagens (com fundo quadriculado para transparência, resolução e zoom Ajustar/100%), Markdown formatado/código e texto com numeração de linhas sem bloquear a galeria. |
| **⚡ Seleção Múltipla & Atalhos** | Selecione vários arquivos (`Ctrl+Click` / `Shift+Click`) para anexar em lote, favoritar ou copiar caminhos; navegue rapidamente pelo teclado. |
| **🌐 Multilíngue & Tema Nativo** | Padrão em **English**, com troca instantânea para **Português (Brasil)** e **Español**. Sincroniza automaticamente com o tema claro/escuro do Antigravity. |

---

## 🎮 Simulador Interativo

Quer testar a galeria, busca, inspetor lateral, prévia de Markdown, seleção múltipla, personalização visual e seletor de idioma antes de instalar?

- **Online (sem instalar nada):** [**Abrir Simulador Interativo**](https://htmlpreview.github.io/?https://github.com/edsonos/antigravity-library/blob/main/docs/index.html)
- **GitHub Pages (quando ativado em `main` / `/docs`):** `https://edsonos.github.io/antigravity-library/`
- **Local:** Clone o repositório e abra [`ui.html`](ui.html) diretamente em qualquer navegador moderno.

> O simulador roda 100% no navegador com dados fictícios e nunca acessa seus arquivos locais.

---

## 🚀 Instalação Rápida

### Requisitos

- **Google Antigravity App** `2.34.0+` com **MCP Apps** habilitado
- **CLI do Antigravity (`agy`)** disponível no `PATH`
- **Windows** com **Windows PowerShell 5.1** (seletor nativo de pastas, miniaturas de imagens grandes e integração com o Explorador)
- **Node.js 18+** (zero pacotes npm, sem chave de API)

### Instale em 3 comandos

```powershell
git clone https://github.com/edsonos/antigravity-library.git
cd antigravity-library
agy plugin validate --strict .
agy plugin install .
```

1. No **Antigravity App**, vá em **Customizations → Installed** e confirme que **Antigravity Library** e o servidor MCP `library` estão ativados.
2. Abra **Plugins → Library** (ou **Favorites**) na barra lateral esquerda ou no menu `+` do painel lateral de uma conversa.
3. Clique em **Add folder** (**Adicionar pasta**) para cadastrar suas pastas de projetos.
4. Use o seletor `EN / PT-BR / ES` no topo ou **Settings & Appearance** para mudar o idioma para **Português (Brasil)** e ligar/desligar o atalho **Favorites** na barra lateral.

---

## ⌨️ Atalhos de Teclado

| Atalho | Ação |
| :--- | :--- |
| `/` ou `Ctrl + K` | Focar na barra de busca |
| `↑` `↓` `←` `→` | Navegar pelos arquivos atualizando o inspetor ao vivo |
| `Enter` / `Espaço` | Inspecionar arquivo focado |
| `F` | Favoritar / desfavoritar o arquivo aberto |
| `G` / `L` | Alternar entre **Grade** e **Lista** |
| `Ctrl + Click` / `Shift + Click` | Seleção múltipla para ações em lote |
| `Esc` | Fechar menus/modais, limpar seleção ou fechar inspetor |

---

## 🔒 Segurança e Privacidade

- **100% Local, Zero Rede:** Sem telemetria, sem CDNs externos, sem nuvem e sem chamadas de rede.
- **Pastas Opt-In:** Nunca varre o disco automaticamente; bloqueia raiz do disco, pasta do usuário, compartilhamentos de rede e pastas sobrepostas.
- **Proteção contra Symlinks e Path Traversal:** Toda leitura revalida `fs.realpath` e `fs.lstat` dentro da pasta cadastrada.
- **Filtro Automático de Segredos:** Ignora arquivos ocultos, `.env*`, `credentials*`, `secret*`, chaves SSH, `service-account*`, `node_modules`, `dist`, `build`, `vendor`, `__pycache__` e `venv`.
- **Não Destrutivo:** Renomear ou remover uma pasta altera apenas `PLUGIN_DATA/library.json` — nunca modifica seus arquivos reais.

---

## 🧪 Desenvolvimento e Testes

```powershell
# Executar testes unitários e de protocolo MCP stdio
node --test tests/library.test.mjs

# Validação estrita do manifesto do plugin
agy plugin validate --strict .
```

Consulte [CHANGELOG.md](CHANGELOG.md) para o histórico completo de versões.

---

## 📄 Licença

Distribuído sob a [Licença MIT](LICENSE).
