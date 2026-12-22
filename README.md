# Portfolio

Protótipo do portfólio do Igor Laurindo separado em **frontend** e **backend**, com conteúdo servido dinamicamente por API REST.

## Estrutura

- `frontend/` - site estático (HTML, CSS, JavaScript, Bootstrap) que consome a API
- `backend/` - API REST em Python (Flask) que fornece o conteúdo do portfólio

## Como rodar localmente

### 1) Backend (API)

```bash
cd backend
python -m venv .venv
# Windows (PowerShell)
.venv\Scripts\Activate.ps1
# Windows (CMD)
# .venv\Scripts\activate.bat

pip install -r requirements.txt
python run.py
```

API disponível em: `http://127.0.0.1:5000/api/v1`

Endpoints principais:
- `GET /api/v1/health`
- `GET /api/v1/portfolio` (payload completo usado pela home)
- `GET /api/v1/profile`
- `GET /api/v1/skills`
- `GET /api/v1/projects`
- `GET /api/v1/projects/<id>`
- `GET /api/v1/certifications`
- `GET /api/v1/certifications/<id>`

Arquivos estáticos servidos pelo backend (protótipo): `http://127.0.0.1:5000/static/...`

### 2) Frontend

Em outro terminal:

```bash
cd frontend
python -m http.server 5500
```

Abra: `http://127.0.0.1:5500`

> O frontend está configurado para chamar `http://127.0.0.1:5000/api/v1` (ver `window.PORTFOLIO_API_BASE` no `frontend/index.html`).

## Como atualizar o conteúdo

Edite o arquivo:

- `backend/app/data/portfolio.json`

Depois recarregue a página do frontend. O conteúdo é carregado em tempo real da API (sem rebuild do frontend).

## Observações do protótipo

- Persistência em arquivo JSON (sem banco de dados).
- Formulário de contato mantém o fluxo atual: validação no front e abertura do WhatsApp com mensagem pronta.
- CORS habilitado para consumo local pelo frontend.
- Baseado no projeto original em `C:\Portfolio`, com separação de responsabilidades (UI x dados/API).
