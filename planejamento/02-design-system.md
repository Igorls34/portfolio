# 02 — Design System (spec)

Fonte da verdade para cores, tipografia, espaçamento, raio, sombra e componentes.
Toda mudança de estilo deve referenciar os tokens abaixo (nunca valores soltos).

---

## 2.1 Cores

### Tokens semânticos (usar no dia a dia)

| Token | Dark | Light | Uso |
|---|---|---|---|
| `--bg` | `#050505` | `#f7f9fc` | fundo da página |
| `--surface` | `#0d0d10` | `#eef3f8` | fundo de seções |
| `--card` | `#0a0a0a` | `#ffffff` | cards |
| `--card-hover` | `#111111` | `#f2f6fb` | card em hover |
| `--surface-soft` | `rgba(255,255,255,.03)` | `rgba(17,24,39,.03)` | realce sutil |
| `--surface-soft-2` | `rgba(255,255,255,.06)` | `rgba(17,24,39,.05)` | realce médio |
| `--text` | `#f5f7fa` | `#111827` | texto principal |
| `--text-muted` | `#a1a9b5` | `#4b5563` | texto secundário |
| `--border` | `#1f1f1f` | `#d9e2ec` | bordas |
| `--input-bg` | `#0b0b0d` | `#ffffff` | inputs |
| `--input-border` | `#2a2a30` | `#cfd8e3` | borda de input |
| `--primary` | `#3b82f6` | `#2563eb` | cor principal |
| `--primary-hover` | `#2563eb` | `#1d4ed8` | hover da principal |
| `--accent` | `#60a5fa` | `#3b82f6` | destaque secundário |
| `--on-primary` | `#ffffff` | `#ffffff` | texto sobre `--primary` |
| `--success` | `#22c55e` | `#16a34a` | sucesso / WhatsApp |
| `--success-hover` | `#16a34a` | `#15803d` | hover do sucesso |
| `--danger` | `#ef4444` | `#dc2626` | erro |
| `--danger-text` | `#fecaca` | `#991b1b` | texto de erro |
| `--danger-bg` | `rgba(239,68,68,.10)` | `rgba(220,38,38,.08)` | fundo de erro |

### Escala de azul (casos raros)
```
--blue-100 #dbeafe · --blue-200 #bfdbfe · --blue-300 #93c5fd
--blue-400 #60a5fa · --blue-500 #3b82f6 · --blue-600 #2563eb · --blue-700 #1d4ed8
```

### Escala de cinza (tema claro)
```
--gray-300 #c7d2e1 · --gray-400 #cfd8e3 · --gray-500 #6b7280
--gray-600 #5b6472 · --gray-700 #4b5563 · --gray-800 #334155 · --gray-900 #111827
```

### Gradientes
```
--gradient-1: linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)
--gradient-2: linear-gradient(135deg, #2563eb, #3b82f6)
--gradient-3: linear-gradient(90deg, #2563eb, #60a5fa, #2563eb)
```

> **Regra:** cor de texto/link de destaque = `--accent` (ou `--blue-300` em casos pontuais).
> O verde WhatsApp = `--success` / `--success-hover`.

---

## 2.2 Tipografia

Fonte única: **Inter** (400–900).

| Token | Valor |
|---|---|
| `--font-sans` | `'Inter', 'Segoe UI', system-ui, sans-serif` |
| `--fs-xs` | `.75rem` |
| `--fs-sm` | `.875rem` |
| `--fs-base` | `1rem` |
| `--fs-md` | `1.125rem` |
| `--fs-lg` | `1.25rem` |
| `--fs-xl` | `1.5rem` |
| `--fs-2xl` | `2rem` |
| `--fs-3xl` | `clamp(2rem, 4.5vw, 2.8rem)` |
| `--fw-regular` | `400` |
| `--fw-medium` | `500` |
| `--fw-semibold` | `600` |
| `--fw-bold` | `700` |
| `--fw-extrabold` | `800` |

- Títulos: `--fs-2xl/3xl`, `--fw-extrabold` (800), line-height `1.1–1.25`.
- Corpo: `--fs-base`, `--fw-regular` (400), line-height `1.6–1.7`.
- Labels/tags: `--fs-xs/sm`, `--fw-semibold` (600), letter-spacing `0.08em`.

> **Regra:** evitar `font-weight: 750/850/900` soltos — usar os tokens de peso.

---

## 2.3 Espaçamento, raio, sombra, movimento

| Token | Valor |
|---|---|
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `20px` |
| `--space-6` | `24px` |
| `--space-7` | `32px` |
| `--space-8` | `40px` |
| `--space-9` | `48px` |
| `--radius-sm` | `10px` |
| `--radius-md` | `16px` |
| `--radius-lg` | `24px` |
| `--radius-full` | `999px` |
| `--shadow-sm` | `0 6px 18px rgba(0,0,0,.18)` |
| `--shadow-md` | `0 12px 30px rgba(0,0,0,.25)` |
| `--shadow-lg` | `0 22px 50px rgba(0,0,0,.35)` |
| `--dur-fast` | `150ms` |
| `--dur-base` | `250ms` |
| `--dur-slow` | `350ms` |
| `--ease` | `cubic-bezier(.4, 0, .2, 1)` |

> **Regra:** raio de card = `--radius-lg`; pills/tags = `--radius-full`; inputs/botões = `--radius-md`/`--radius-sm`.

---

## 2.4 Componentes (primitivos)

Nomenclatura **BEM** (`.bloco`, `.bloco__elemento`, `.bloco--modificador`).

### Botão
```
.btn · .btn--primary · .btn--secondary · .btn--ghost
```

### Card
```
.card · .card__header · .card__title · .card__body · .card__footer
.card--project · .card--cert · .card--featured
```
(hoje: `.project-card`, `.cert-card`, `.explore-card`, `.proof-card` → padronizar para `.card--*`)

### Tag / Pill
```
.tag · .tag--tech · .pill · .pill--count
```
(hoje: `.project-techs span`, `.meta-pill`, `.explore-pill` → unificar)

### Formulário
```
.field · .field__label · .field__input · .field__error
```

### Header / Footer
```
.site-header · .site-header__logo · .site-header__nav · .site-header__actions
.site-footer · .site-footer__inner · .site-footer__nav · .site-footer__bottom
```
(o footer já é BEM; padronizar o header igual)

---

## 2.5 Estrutura de arquivos (alvo)

```
assets/css/
  base.css        → reset + tokens (dark/light) + tipografia + utilitários
  components.css  → botões, cards, tags, forms, header, footer
  layout.css      → hero, sections, grids, page-hero, breadcrumb
  effects.css     → animações/efeitos (já existe; organizar por categoria)
  responsive.css  → media queries
  admin.css       → admin (extrair de pages.css)
```

> **Regra:** tokens só em `base.css`; nenhum outro arquivo define cor nova.

---

## 2.6 Mapeamento de migração (cor solta → token)

| Valor atual | Substituir por |
|---|---|
| `#93c5fd` | `--accent` (texto/link) ou `--blue-300` |
| `#bfdbfe` | `--blue-200` |
| `#dbeafe` | `--blue-100` |
| `#1d4ed8` | `--blue-700` |
| `#22c55e` | `--success` |
| `#16a34a` | `--success-hover` |
| `#040405 / #050506 / #0a0a0c` | `--card` / `--surface` |
| `#fff / #FFF / #ffffff` | `--on-primary` (sobre azul) |
| `#2a2a2f` | `--input-border` |
| `#6b7280 / #5b6472 / #4b5563 / #334155 / #111827` | `--gray-*` / `--text-muted` / `--text` |
| `#7f1d1d / #991b1b / #fecaca` | `--danger` / `--danger-text` |
| `#bbf7d0` | `--success-bg` (adicionar) |
| `#c7d2e1 / #cfd8e3 / #d9e2ec / #eef3f8 / #f2f6fb / #f7f9fc / #ffffff` | `--gray-*` / `--border` / `--surface` / `--bg` (light) |
