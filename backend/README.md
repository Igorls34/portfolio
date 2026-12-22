# Backend (API REST)

API em Python/Flask para servir o conteúdo do portfólio.

## Rodar

```bash
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

A API sobe em `http://127.0.0.1:5000`.

## Endpoints

- `GET /api/v1/health`
- `GET /api/v1/portfolio`
- `GET /api/v1/profile`
- `GET /api/v1/skills`
- `GET /api/v1/projects`
- `GET /api/v1/projects/<id>`
- `GET /api/v1/certifications`
- `GET /api/v1/certifications/<id>`

## Dados

Fonte de conteúdo: `app/data/portfolio.json`.
