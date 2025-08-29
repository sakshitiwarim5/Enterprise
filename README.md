# DiscvrAI Prototype (Minimal)
A minimal working prototype for the DiscvrAI assignment. Contains a simple Express backend (mock search) and a Next.js frontend.

## Quick start (run locally)

### Backend
```
cd backend
cp .env
npm install
npm run dev
```
Server runs at http://localhost:4000

### Frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:3000

This prototype uses in-memory sample documents and a simple hybrid-like behavior (keyword search using Lunr + optional OpenAI embeddings if you provide a key).
