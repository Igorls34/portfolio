# 03 — Plano de migração + governança

Execução em 6 fases, **cada uma reversível e testável**. Avançar só após o checklist da fase.

---

## Fase 1 — Consolidar tokens
**Objetivo:** um único lugar para os tokens (dark + light).

**Passos:**
1. Juntar os 2 blocos `:root` do `base.css` em um só.
2. Garantir que `html[data-theme="light"]` fique junto (logo abaixo do `:root`).
3. Adicionar os tokens que faltam (escala azul/cinza, `--success`, `--danger`, spacing, radius, motion).
4. Renomear tokens ambíguos sem quebrar (com alias, ex.: `--text-white` → `--text`, mantendo o antigo por 1 release).

**Arquivos:** `base.css`.
**Risco:** baixo (renomear via "adicionar novo + manter antigo" evita quebra).
**Aceite:** nenhum `:root` duplicado; `data-theme` contém todo o tema claro.

## Fase 2 — Substituir cores "mágicas"
**Objetivo:** zero hex/rgba solto fora dos tokens.

**Passos:**
1. Aplicar o mapeamento da seção 2.6 em cada arquivo (substituição mecânica).
2. Substituir `#93c5fd`, `#22c55e`, `#fff`, pretos soltos etc. pelos tokens.
3. Conferir `effects.css`, `hero.css`, `pages.css`, `sections.css`, `contact.css`, `navigation.css`.

**Arquivos:** todos os CSS (exceto `responsive.css`, que já está limpo).
**Risco:** baixo (mesmas cores, só com nome de token).
**Aceite:** `grep '#[0-9a-fA-F]'` fora de `base.css` retorna vazio.

## Fase 3 — Normalizar raio, espaço e pesos
**Objetivo:** escala única para `border-radius`, `gap/padding` e `font-weight`.

**Passos:**
1. Trocar `20/22/24/28px` → `--radius-lg`; `999px` → `--radius-full`; `12/14px` → `--radius-md/sm`.
2. Trocar `gap/padding` repetidos por `--space-*` (onde fizer sentido).
3. Trocar `font-weight: 750/850/900` → `--fw-*` (ou valores da escala 600/700/800).

**Arquivos:** todos os CSS.
**Risco:** baixo (ajuste fino visual; conferir no browser).
**Aceite:** nenhum raio/peso "exótico" solto.

## Fase 4 — Extrair estilos inline dos HTML
**Objetivo:** remover `<style>` e `style=""` dos HTML.

**Passos:**
1. Mover os `<style>` inline (index, admin, certificacoes, item, projetos) para o CSS correto.
2. Trocar `style=""` por classes utilitárias (ex.: `.u-mt-*`, `.u-mb-*`) ou classes de componente.
3. Priorizar `index.html` (13 atributos) e `admin.html` (9).

**Arquivos:** HTML + CSS.
**Risco:** médio (mexer em layout; conferir página a página).
**Aceite:** `grep '<style'` e `grep 'style="'` retornam vazio nos HTML.

## Fase 5 — Documentar
**Objetivo:** registrar o design system para consulta futura.

**Passos:**
1. Consolidar este diretório como a referência oficial.
2. Adicionar um comentário no topo do `base.css` apontando para `planejamento/02-design-system.md`.
3. (opcional) gerar um `tokens.css` separado se `base.css` ficar grande.

**Risco:** nenhum.
**Aceite:** qualquer pessoa consegue achar a tabela de tokens.

## Fase 6 — Reorganizar arquivos (opcional)
**Objetivo:** separar `pages.css` (hoje "sacola") e padronizar nomes BEM.

**Passos:**
1. Extrair de `pages.css`: footer → `components.css`, admin → `admin.css`, 404/legal → `layout.css`.
2. Renomear componentes para BEM (`.project-card` → `.card--project`, etc.) **com alias** para não quebrar o JS.

**Risco:** médio-alto (toca selectors usados no JS). Fazer por último, com testes.

---

## Checklist geral (rodar em cada fase)

- [ ] `Ctrl+F5` e conferir visual em dark e light.
- [ ] Conferir home, projetos, certificações, detalhe, admin, 404, privacidade.
- [ ] Nenhuma cor/raio/peso "mágico" reintroduzido.
- [ ] Sem regressão de responsivo (mobile/menu).

## Governança (regras permanentes)

1. **Nunca usar cor solta** — sempre token (`base.css`).
2. **Tema claro/escuro só via `data-theme` + tokens.**
3. **Um lugar para cada cor** — se repetir em 2 arquivos, vira token.
4. **Componentes em BEM**, estados com `is-`/`has-`.
5. **Efeitos em `effects.css`**, componentes em `components.css`, layout em `layout.css`.
6. **Antes de mexer em estilo**, consultar `planejamento/02-design-system.md`.
7. **Todo novo token** deve ter valor em dark **e** light.
