# Frontend

Site estático (HTML/CSS/JS + Bootstrap) que consome a API REST do backend.

## Rodar

```bash
python -m http.server 5500
```

Acesse `http://127.0.0.1:5500`.

## Configuração da API

No `index.html`:

```html
<script>
  window.PORTFOLIO_API_BASE = 'http://127.0.0.1:5000/api/v1';
</script>
```

## Arquivos principais

- `assets/js/api.js` - cliente HTTP da API
- `assets/js/content.js` - renderização dinâmica das seções
- `assets/js/script.js` - formulário/WhatsApp
- `assets/js/core.js` - validações/utilitários puros (reaproveitado do projeto original)
