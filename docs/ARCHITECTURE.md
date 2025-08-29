# Architecture (Minimal Prototype)
This is a simplified architecture for the prototype used in the assignment.

Components:
- Frontend (Next.js) — search UI, filters, snippets.
- Backend (Express) — /search, /suggest, /index endpoints. In-memory document store.
- Search: Lunr.js (keyword) + optional OpenAI embeddings (if OPENAI_API_KEY is provided).
- Storage: In-memory (demo). Replace with Postgres/Elastic/Vector DB in production.

Design choices:
- Next.js for fast UI and easy deployment.
- Express for rapid API development.
- Lunr for local keyword indexing (demo).
- Optional OpenAI embeddings for semantic similarity.
