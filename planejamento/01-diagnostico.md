# 01 — Diagnóstico do estado atual

## 1.1 Inventário de arquivos

### CSS (`frontend/assets/css/`)
| Arquivo | Linhas | Responsabilidade atual | Observação |
|---|---|---|---|
| `base.css` | ~237 | tokens (2 `:root`), reset, global, scrollbar, cursor, skip-link, containers | **2 blocos `:root` + `html[data-theme="light"]`** |
| `navigation.css` | ~124 | header, nav, logo, theme-toggle | cores soltas `#2563eb`, `#93c5fd` |
| `hero.css` | ~276 | hero, botões, WhatsApp float | verde WhatsApp solto, `#FFF`, `#2a2a2f` |
| `sections.css` | ~698 | about, skills, projects, certifications | maior arquivo; pretos soltos `#040405`… |
| `contact.css` | ~276 | formulário de contato, footer-legal | `#22c55e`, `#6b7280`, `#93c5fd`, `#bfdbfe` |
| `pages.css` | ~508 | footer, reveal, detail, admin, legal, 404, breadcrumb | **"sacola"** — mistura de contextos |
| `responsive.css` | ~173 | media queries | ok (0 hex solto) |
| `effects.css` | ~343 | efeitos/animações | ok conceitualmente, cresce sem categoria |

### HTML (`frontend/`)
7 páginas: `index`, `projetos`, `certificacoes`, `item`, `admin`, `404`, `privacidade`.
- 5 páginas têm `<style>` inline (index, admin, certificacoes, item, projetos).
- `index.html` tem ~13 atributos `style=""` soltos.

### JS (`frontend/assets/js/`)
12 arquivos, sem módulos (globals `PortfolioCore`, `PortfolioAPI`). Não é foco desta unificação,
mas o CSS de admin vive em `pages.css` e poderia ter arquivo próprio.

## 1.2 Tokens atuais (duplicados)

Bloco 1 (`base.css`):
```
--primary #3b82f6 · --primary-hover #2563eb · --primary-glow rgba(59,130,246,.35)
--accent #60a5fa · --accent-glow rgba(59,130,246,.20)
--bg-dark #050505 · --bg-card #0a0a0a · --bg-card-hover #111111 · --bg-surface #0d0d10
--text-white #f5f7fa · --text-muted #a1a9b5
--border-color #1f1f1f · --border-glow rgba(59,130,246,.15)
--gradient-1/2/3 · --radius 16px · --radius-sm 10px · --shadow-soft
```

Bloco 2 (`base.css`):
```
--header-bg · --header-bg-scrolled · --header-border
--surface-soft rgba(255,255,255,.03) · --surface-soft-2 rgba(255,255,255,.06)
--input-bg #0b0b0d · --input-border #2a2a30 · --scrollbar-thumb #1f1f1f
```

Tema claro: `html[data-theme="light"] { … }` (sobrescreve os tokens de cor).

> **Problema:** tokens espalhados em 2 blocos + overrides de tema em outro lugar;
> alguns nomes ambíguos (`--text-white` que no claro vira texto escuro).

## 1.3 Cores "mágicas" (fora de token)

| Cor | Arquivos onde aparece | Papel sugerido |
|---|---|---|
| `#93c5fd` | contact, effects, hero, navigation, pages, sections | azul-300 (link/destaque) |
| `#bfdbfe` | contact, effects | azul-200 |
| `#dbeafe` | pages, sections | azul-100 |
| `#1d4ed8` | base, pages, sections | azul-700 |
| `#22c55e` | hero, contact | success (WhatsApp) |
| `#16a34a` | hero | success-hover |
| `#040405 / #050506 / #0a0a0c` | sections | superfície (pretos) |
| `#fff / #FFF / #ffffff` | hero, pages, effects | branco (texto sobre primária) |
| `#2a2a2f` | hero | input/panel |
| `#6b7280 / #334155 / #5b6472 / #4b5563 / #111827` | pages, contact, base | cinza (escala) |
| `#7f1d1d / #991b1b / #fecaca` | pages | danger |
| `#bbf7d0` | pages | success-bg |
| `#c7d2e1 / #cfd8e3 / #d9e2ec / #eef3f8 / #f2f6fb / #f7f9fc / #ffffff` | base, pages | tema claro (cinza claro) |

## 1.4 Problemas de consistência

1. **Tokens duplicados/espalhados** (2 `:root` + overrides).
2. **Cores soltas** repetidas em até 6 arquivos (ex.: `#93c5fd`).
3. **Raio sem escala** — `16px`, `10px` são tokens, mas há `20/22/24/28/999px` soltos.
4. **Pesos de fonte soltos** — `600/700/750/800/850/900` sem escala documentada.
5. **Estilos inline** em HTML (`<style>` e `style=""`).
6. **Nomes misturados** — BEM (`.project-card__top`, `.site-footer__inner`) vs flat (`.proof-card`, `.explore-pill`).
7. **`pages.css` mistura contextos** (footer + admin + detalhe + 404 + legal).
8. **Sem documentação** — não há registro de tokens/convenções.

## 1.5 O que já está bom (manter)

- Tema claro/escuro via `data-theme` (mecanismo correto).
- Paleta azul/branco/preto já simplificada.
- `responsive.css` limpo (0 cores soltas).
- `effects.css` separa bem "efeito" de "layout" (só falta organizar por categoria).
- Componentes principais já têm cara consistente (cards, pills, footer BEM).
