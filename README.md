# Pantry — a recipe discovery board

A Pinterest-style gallery for recipes, built with a **Django REST Framework** backend
and a **React (Vite + Tailwind)** frontend. Users can browse a masonry grid of recipes,
search and filter by category/tag/difficulty, sign up, post their own recipes with
photos, edit or delete their own posts, save (pin) recipes to a personal board, and
leave comments.

```
pantry/
├── backend/     Django + DRF API (JWT auth, recipes, categories, tags, saves, comments)
└── frontend/    React + Vite + Tailwind single-page app
```

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env            # edit SECRET_KEY etc. if you like

python manage.py migrate
python manage.py createsuperuser   # optional, for /admin/
python manage.py seed_demo         # optional: adds demo user + 12 sample recipes

python manage.py runserver         # http://localhost:8000
```

Demo login created by `seed_demo`: **chef_demo / demopass123**

API root: `http://localhost:8000/api/`
Admin: `http://localhost:8000/admin/`

### Key endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Create an account, returns JWT tokens |
| POST | `/api/auth/login/` | Obtain JWT access/refresh tokens |
| POST | `/api/auth/login/refresh/` | Refresh an access token |
| GET/PATCH | `/api/auth/me/` | Current user + profile |
| GET | `/api/recipes/` | List recipes — supports `?search=`, `?category=`, `?tag=`, `?difficulty=`, `?max_time=` |
| POST | `/api/recipes/` | Create a recipe (multipart form, auth required) |
| GET | `/api/recipes/{slug}/` | Recipe detail |
| PATCH/DELETE | `/api/recipes/{slug}/` | Edit/delete — owner only |
| POST | `/api/recipes/{slug}/save/` | Toggle save (pin) for the current user |
| GET | `/api/recipes/mine/` | Recipes posted by the current user |
| GET | `/api/recipes/saved/` | Recipes saved by the current user |
| GET/POST | `/api/recipes/{slug}/comments/` | List/add comments |
| GET | `/api/categories/`, `/api/tags/` | Lookup lists |

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env    # points VITE_API_BASE at the Django server

npm run dev              # http://localhost:5173
```

Make sure the Django server is running on `http://localhost:8000` (or update
`VITE_API_BASE` in `frontend/.env` to match).

## 3. What's included

- **Auth** — JWT-based signup/login with automatic access-token refresh
- **Full CRUD** — post, edit, and delete your own recipes (image, ingredients,
  instructions, category, tags, cook time, servings, difficulty)
- **Save/pin** — heart any recipe to add it to your personal saved board
- **Search & filters** — full-text search plus category, tag, and difficulty filters
- **Comments** — logged-in users can leave tips/notes on any recipe
- **Masonry gallery UI** — responsive Pinterest-style grid with a distinctive
  dog-eared recipe-card visual treatment, built with Tailwind

## 4. Customizing

- Swap the color palette/fonts in `frontend/tailwind.config.js` and `index.html`.
- Add more fields to `Recipe` in `backend/recipes/models.py`, then run
  `python manage.py makemigrations && python manage.py migrate`.
- Deploy the API anywhere Django runs (Render, Railway, Fly.io, a VPS) and the
  frontend anywhere static sites are served (Vercel, Netlify) — just point
  `VITE_API_BASE` at the deployed API URL and update `CORS_ALLOWED_ORIGINS`
  in the backend `.env`.
