# Planejamento — Unificação do Design System

> Projeto: Portfólio IgorDev · Data: 21/12/2026
> Objetivo: unificar tokens, componentes e convenções para manter consistência visual
> entre todas as páginas (modo claro/escuro), **sem reescrever a base**.

## Resumo executivo

O frontend evoluiu de forma incremental e acumulou inconsistências: tokens duplicados
(dois blocos `:root`), cores "mágicas" espalhadas em 7 arquivos CSS, raios/pesos soltos,
estilos inline nos HTML e nomes misturados (BEM vs flat). O plano propõe **consolidar um
único design system** (tokens → componentes → convenções) e migrar em fases de baixo risco.

## Decisões principais

1. **Manter a base** — sem reescrever arquivos nem trocar o stack (HTML + Bootstrap + CSS próprio + JS vanilla).
2. **Tokens como única fonte de verdade** — centralizados em `base.css`.
3. **Paleta azul / branco / preto** (já adotada) — com escala semântica + escala de azul/cinza.
4. **Tipografia única (Inter)** — conforme decisão atual (sem as fontes de título/mono).
5. **Migração incremental** — 6 fases, cada uma reversível e testável.
6. **Documentação viva** — este diretório passa a ser a referência do design system.

## Índice

| Documento | Conteúdo |
|---|---|
| [01-diagnostico.md](01-diagnostico.md) | Estado atual detalhado (arquivos, tokens, cores soltas, problemas) |
| [02-design-system.md](02-design-system.md) | Spec do design system (tokens, componentes, tipografia, naming) |
| [03-plano-de-migracao.md](03-plano-de-migracao.md) | Fases de execução, checklist e governança (design system) |
| [04-copy.md](04-copy.md) | Plano de copy: posicionamento, voz, e reescrita (leigo + técnico) |
| [Manual de Marca](../brand/MANUAL-DE-MARCA.md) | Identidade completa: nome, slogan, logo, cores, tipografia, voz e aplicações |

## Como usar este plano

- Antes de qualquer mudança de estilo, consultar `02-design-system.md` (fonte da verdade).
- Executar as fases na ordem de `03-plano-de-migracao.md`.
- Cada fase termina com um checklist; não avançar sem marcar tudo.
