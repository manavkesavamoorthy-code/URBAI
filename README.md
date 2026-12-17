# URBAI

Monorepo for the URBAI project.

| Folder      | Owner    | Description                                   |
|-------------|----------|-----------------------------------------------|
| `frontend/` | Person 1 | Next.js app (UI, components, client libs)     |
| `backend/`  | Person 2 | Python API (`main.py`, `api/`, `ai/`, `database/`, `data/`) |
| `docs/`     | Shared   | `API_CONTRACT.md` — agreed API between FE and BE |

## Getting started

```bash
git clone <repo-url>
cd URBAI
```

### Frontend
```bash
cd frontend
cp .env.example .env.local   # fill in values
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## Team workflow
- Never commit directly to `main`. Create a branch: `git checkout -b feature/<name>`
- Open a Pull Request and get one review before merging.
- Pull often: `git pull origin main`
- Update `docs/API_CONTRACT.md` whenever an endpoint changes.
- Never commit secrets. `.env.local` is gitignored; share keys privately.
