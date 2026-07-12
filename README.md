# KnowledgeAI — AI-Powered Task & Knowledge Management System

A full-stack MVP with JWT-based RBAC, semantic document search (no external LLM),
and task management — built with FastAPI, React, MySQL, and ChromaDB.

---

## Tech Stack

| Layer       | Technology                                      |
|-------------|--------------------------------------------------|
| Backend     | Python 3.10+, FastAPI, SQLAlchemy ORM, Uvicorn  |
| Database    | MySQL (relational data — 5 tables)              |
| Vector DB   | ChromaDB (persistent, on-disk)                  |
| Embeddings  | `sentence-transformers` · `all-MiniLM-L6-v2`    |
| PDF parsing | `pypdf`                                          |
| Frontend    | React 18 + Vite, Axios, React Router v6          |
| Auth        | JWT (`python-jose`) + `passlib[bcrypt]`          |

---

## Project Structure

```
future_transformations/
├── backend/
│   ├── core/          # config, DB session, JWT security, RBAC deps
│   ├── models/        # SQLAlchemy ORM (5 tables)
│   ├── schemas/       # Pydantic request/response models
│   ├── services/      # embedding, chroma, analytics, logging logic
│   ├── routers/       # auth, documents, search, tasks, analytics
│   ├── vector_store.py # thin ChromaDB persistent client wrapper
│   ├── main.py         # FastAPI app entry point
│   ├── seed.py         # seed roles + admin user
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/        # Axios instance + Bearer interceptor
        ├── components/ # Layout (sidebar nav)
        └── pages/      # Login, AdminUpload, AdminTasks, AdminAnalytics,
                        #         UserTasks, UserSearch
```

---

## Setup

### 1. Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL 8.0 running locally

### 2. MySQL — Create the Database

```sql
CREATE DATABASE taskdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Backend Setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies (~80 MB for sentence-transformers model, downloaded on first run)
pip install -r requirements.txt

# Configure environment variables
# Edit .env with your MySQL credentials:
#   DATABASE_URL=mysql+pymysql://root:yourpassword@localhost:3306/taskdb
#   JWT_SECRET=your_random_secret_here

# Seed the database (creates tables + roles + admin user)
python seed.py

# Start the backend
uvicorn main:app --reload --port 8000
```

The API docs are available at: http://localhost:8000/docs

**Default admin credentials (created by seed.py):**
- Email: `admin@example.com`
- Password: `admin123`

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

---

## Environment Variables (backend/.env)

| Variable                    | Description                              | Default       |
|-----------------------------|------------------------------------------|---------------|
| `DATABASE_URL`              | SQLAlchemy MySQL connection string       | (required)    |
| `JWT_SECRET`                | Secret key for signing JWTs             | (required)    |
| `JWT_ALGORITHM`             | JWT algorithm                            | `HS256`       |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime                         | `60`          |
| `CHROMA_PERSIST_PATH`       | On-disk path for ChromaDB               | `./chroma_db` |

---

## API Endpoints

| Method | Path                     | Auth        | Description                              |
|--------|--------------------------|-------------|------------------------------------------|
| POST   | `/auth/register`         | Public      | Create a user account                    |
| POST   | `/auth/login`            | Public      | Get JWT token                            |
| GET    | `/documents`             | Any user    | List uploaded documents                  |
| POST   | `/documents`             | Admin only  | Upload PDF/TXT, chunk, embed, store      |
| POST   | `/search`                | Any user    | Semantic search over indexed chunks      |
| GET    | `/tasks`                 | Role-aware  | List tasks (admin: all; user: own)       |
| POST   | `/tasks`                 | Admin only  | Create and assign a task                 |
| PATCH  | `/tasks/{id}/status`     | Auth        | Update task status (pending→completed)   |
| GET    | `/analytics`             | Admin only  | Task stats + top search queries          |

Query params for `GET /tasks`: `?status=pending|completed&assigned_to=<user_id>`

---

## How the Semantic Search Works

```
User query (string)
       │
       ▼
embedding_service.embed(query)
  → SentenceTransformer("all-MiniLM-L6-v2").encode()
  → 384-dimensional float vector

       │
       ▼
chroma_service.search_chunks(query, top_k)
  → collection.query(query_embeddings=[vector], n_results=top_k)
  → ChromaDB computes cosine similarity against stored chunk embeddings

       │
       ▼
Ranked results returned:
  { chunk_text, filename, document_id, score (1 - cosine_distance) }
```

**Key points:**
- **No external LLM API** — all embeddings generated locally with sentence-transformers.
- Documents are chunked at ~500 characters on upload; each chunk is individually embedded.
- ChromaDB uses HNSW index with cosine distance for fast approximate nearest-neighbor search.
- Scores range 0–1; higher = more semantically similar.
- Every search is logged to `activity_logs` for analytics.

---

## RBAC Summary

| Action                     | Admin | User |
|----------------------------|-------|------|
| Upload documents           | ✅    | ❌   |
| List documents             | ✅    | ✅   |
| Semantic search            | ✅    | ✅   |
| Create/assign tasks        | ✅    | ❌   |
| View all tasks             | ✅    | ❌   |
| View own tasks             | ✅    | ✅   |
| Update own task status     | ✅    | ✅   |
| View analytics             | ✅    | ❌   |

---

## Seeded Users

| Email               | Password  | Role  |
|---------------------|-----------|-------|
| admin@example.com   | admin123  | admin |

Register additional users via `POST /auth/register` with `{"role": "user"}`.
