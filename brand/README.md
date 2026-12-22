# Pasta de Marca (Brand)

Presets de logo do **IgorDev** em vários formatos. Troque os arquivos desta pasta
pelas suas versões finais, mantendo os **mesmos nomes** para não precisar alterar
referências no código.

## Arquivos

| Arquivo | Formato | Tamanho | Uso / onde é usado |
|---|---|---|---|
| `logo.svg` | SVG (vetor) | 236×64 | Versão principal (fundo claro). Texto escuro + azul. |
| `logo-white.svg` | SVG (vetor) | 236×64 | Versão para fundo escuro. Texto branco + azul claro. |
| `logo-icon.svg` | SVG (vetor) | 64×64 | Monograma "ID" (badge). |
| `favicon.svg` | SVG (vetor) | 64×64 | Favicon (o site usa `assets/img/favicon.svg`). |
| `favicon.ico` | ICO | 16/32/48 | Favicon multi-tamanho (fallback). |
| `favicon-16/32/48.png` | PNG | 16/32/48 | Favicons raster. |
| `logo-icon-64/128/192/512.png` | PNG | 64–512 | Ícone/monograma para apps, PWA, atalhos. |
| `logo-192/512.png` | PNG | 192/512 | Logo horizontal (ícone + "IgorDev") para PWA. |
| `og-image.png` | PNG | 1200×630 | Imagem de compartilhamento (Open Graph). O site usa `assets/img/og-image.jpg`. |

## Como substituir

1. Crie seu logo final.
2. Exporte nos formatos/tamanhos indicados.
3. Substitua os arquivos desta pasta **mantendo os nomes**.
4. Copie para os locais que o site consome:
   - `frontend/assets/img/favicon.svg` ← `favicon.svg`
   - `frontend/assets/img/og-image.jpg` ← exporte `og-image` como `.jpg`/`.png`
   - (opcional) `frontend/assets/img/` ← demais ícones/PNGs, se for usá-los.

> O cabeçalho do site usa o texto "Igor**Dev**" (HTML) com destaque azul — se preferir
> usar a imagem do logo no lugar do texto, basta trocar o `<a class="logo">` no header
> por um `<img>` apontando para `assets/img/logo.svg` (ou `.png`).

## Cores da marca

- Azul primário: `#3b82f6`
- Azul claro: `#60a5fa`
- Azul escuro (hover): `#2563eb`
- Texto (fundo claro): `#0f172a`
- Texto (fundo escuro): `#ffffff`
