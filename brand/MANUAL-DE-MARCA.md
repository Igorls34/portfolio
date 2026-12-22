# Manual de Marca — Igor Dev

> Documento oficial de identidade visual e verbal da marca. Fonte da verdade para cores,
> tipografia, logo, voz e aplicações. · Versão 1.0

---

## 1. Identidade

| Item | Definição |
|---|---|
| **Nome** | Igor Dev (grafia: **Igor** + **Dev** em azul, ou "IgorDev") |
| **Slogan** | "Tecnologia que trabalha por você." |
| **Posicionamento** | Para pequenos negócios de Volta Redonda e região, sou o desenvolvedor que entrega presença digital + automação que geram venda, sem você precisar entender de tecnologia. |
| **Proposta de valor** | "Você ganha tempo e vende mais — eu cuido de site, automação e IA." |
| **Atuação** | Volta Redonda (RJ) e Sul Fluminense — atendimento local, presencial ou online. |

### Personalidade da marca
- **Confiável** — entrega, cumpre prazo, fala a verdade.
- **Direto** — vai ao ponto, sem enrolação.
- **Moderno** — atual, ligado a IA e automação.
- **Acessível** — traduz tecnologia para linguagem simples.

### Público (dois perfis)
1. **Leigo local** — donos de pequenos negócios (comércio, clínicas, prestadores).
2. **Técnico** — empresas e recrutadores que avaliam capacidade.

---

## 2. Logo

### Conceito
Monograma **"ID"** (badge azul com cantos arredondados) + wordmark **"IgorDev"** (Igor neutro, Dev em azul).

### Versões
| Versão | Arquivo | Uso |
|---|---|---|
| Principal (fundo claro) | `brand/logo.svg` | site, documentos |
| Fundo escuro | `brand/logo-white.svg` | header escuro, rodapé |
| Ícone / monograma | `brand/logo-icon.svg` | favicon, avatar, app |
| Favicon | `brand/favicon.svg` + `favicon.ico` | navegador |
| Social (1200×630) | `brand/og-image.png` | compartilhamento |
| Raster (PNG) | `brand/logo-*.png`, `logo-icon-*.png` | PWA, apps, impressão |

### Regras de uso
- **Espaçamento mínimo:** igual à altura do "I" ao redor do logo.
- **Tamanho mínimo:** 24px de altura (não usar menor que isso).
- **Cores permitidas:** azul + branco + preto (não recolorir).
- **Proibido:** distorcer, rotacionar, aplicar sombra/gradiente por cima, trocar a fonte do wordmark.

---

## 3. Cores

### Paleta principal (azul, branco, preto/cinza)

| Papel | Hex | Uso |
|---|---|---|
| **Azul primário** | `#3b82f6` | ações, links, destaque |
| Azul hover | `#2563eb` | hover de botões/links |
| Azul claro (acento) | `#60a5fa` | destaques secundários |
| Azul escuro | `#1d4ed8` | gradientes |
| **Preto (fundo escuro)** | `#050505` | fundo (dark) |
| Cinza escuro (card) | `#0a0a0a` | cards (dark) |
| **Branco (fundo claro)** | `#f7f9fc` | fundo (light) |
| Branco puro (card) | `#ffffff` | cards (light) |
| Texto (dark) | `#f5f7fa` | texto principal |
| Texto (light) | `#111827` | texto principal |
| Texto secundário | `#a1a9b5` / `#4b5563` | legendas, descrições |

### Escala de azul (detalhes)
```
#dbeafe → #bfdbfe → #93c5fd → #60a5fa → #3b82f6 → #2563eb → #1d4ed8
(mais claro)                                        (mais escuro)
```

### Cores de apoio (funcionais)
| Papel | Hex |
|---|---|
| Sucesso / WhatsApp | `#22c55e` (hover `#16a34a`) |
| Erro | `#ef4444` (texto `#fecaca`) |
| Aviso | `#f59e0b` |

### Proporção de uso (60 / 30 / 10)
- **60%** — preto/branco/cinza (base, fundos, texto).
- **30%** — azul primário (ações e destaques).
- **10%** — azul claro + cores de apoio (detalhes, acentos).

### Gradientes
```
--gradient-1: 135deg, #1d4ed8 → #3b82f6 → #60a5fa
--gradient-2: 135deg, #2563eb → #3b82f6
--gradient-3: 90deg,  #2563eb → #60a5fa → #2563eb
```

---

## 4. Tipografia

Família única: **Inter** (400–900).

### Hierarquia
| Papel | Peso | Tamanho | Uso |
|---|---|---|---|
| Título principal (hero) | 800 | clamp(2.5rem, 5vw, 4rem) | nome/hero |
| Título de seção | 800 | clamp(2rem, 4.5vw, 2.8rem) | seções |
| Título de card | 700 | 1.28rem | cards |
| Corpo | 400 | 1rem (line-height 1.7) | parágrafos |
| Subtítulo/destaque | 500 | 1.125rem | taglines |
| Label/tag | 600 | 0.78rem (uppercase, ls .08em) | labels, chips |

### Escala de tamanho
```
xs .75rem · sm .875rem · base 1rem · md 1.125rem · lg 1.25rem · xl 1.5rem · 2xl 2rem · 3xl 2.8rem
```

> **Regra:** títulos usam Inter 700–800; corpo usa Inter 400–500; tags usam Inter 600 em caixa alta.
> (Se um dia quiser uma fonte de display, a sugestão é **Plus Jakarta Sans** só nos títulos.)

---

## 5. Elementos visuais

- **Ícones:** Font Awesome 6 (sólidos e de marcas).
- **Raio (border-radius):** `10px` (inputs) · `16px` (botões) · `24px` (cards) · `999px` (pills/tags).
- **Sombra:** suave, azulada, com pouca intensidade (nunca dura/preto chapado).
- **Espaçamento:** escala de 4px (4, 8, 12, 16, 20, 24, 32, 40, 48).
- **Efeitos/motion:** sutis (hover leve, shimmer, float) — sempre respeitando `prefers-reduced-motion`.
- **Estilo geral:** dark de fundo, superfícies com leve transparência, bordas finas, brilho azul discreto.

---

## 6. Voz e tom (copy)

### Como a marca fala
- **Direta e simples** — benefício primeiro, jargão depois.
- **Confiança sem arrogância** — "transformo desafios em solução", não "o melhor do mercado".
- **Local e próximo** — cita Volta Redonda e região onde fizer sentido.

### Palavras que usar
economizar tempo · vender mais · automatizar · simplificar · resultado · sem complicação

### Palavras que evitar
inovação · excelência · sinergia · robusto · clichês vazios

*(Detalhes completos no plano de copy: `planejamento/04-copy.md`.)*

---

## 7. Aplicações

| Aplicação | Uso da marca |
|---|---|
| **Website** | logo principal, paleta azul/branco/preto, Inter, dark/light |
| **WhatsApp** | foto = logo-icon, descrição = slogan, resposta automática na voz da marca |
| **Redes sociais** | logo-icon como avatar, capa com `og-image`, posts com azul primário |
| **Proposta comercial** | logo no topo, cores da paleta, voz direta |
| **Assinatura de e-mail** | nome + "Desenvolvedor · Volta Redonda/RJ" + WhatsApp |

---

## 8. Arquivos (assets)

- **Logos e ícones:** `F:\Portifolio\brand\` (SVG, PNG, ICO, og-image).
- **Design system (tokens):** `F:\Portifolio\planejamento\02-design-system.md`.
- **Copy e voz:** `F:\Portifolio\planejamento\04-copy.md`.
- **Referência visual viva:** o próprio site (`F:\Portifolio\frontend`).

> Este manual é a referência oficial. Toda mudança de cor, fonte ou logo deve ser registrada aqui primeiro.
