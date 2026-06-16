# Collaborative Editor — Proof of Concept

This repository contains a minimal, local proof-of-concept demonstrating real-time collaborative editing. It intentionally avoids external cloud dependencies and focuses on the core collaboration flow: live text sync, presence, and cursor sharing.

## Goals
- Demonstrate real-time document sync between multiple browser windows
- Show active-collaborator presence and cursor sharing
- Keep the implementation small and easy to review for an interview assessment

## Quickstart (dev)

Prerequisites: Node 18+ (or Node 22 for Docker), Git.

1. Install root dependencies and start the backend:

```bash
# from repo root
npm install
npm run start:server
# or use: node src/server.js
```

2. Start the frontend dev server (in a separate terminal):

```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

3. Open two browser windows and append a `userId` query param to each URL, for example:

```
http://localhost:5173/?userId=alice
http://localhost:5173/?userId=bob
```

Edits in one window will appear in the other. Move the mouse inside the editor to broadcast cursor position.

## Docker (optional)

This repository contains a `docker-compose.yml` for running the server and frontend in containers. Build and run with:

```bash
docker compose up --build
```

## Files of interest

- `src/server.js` — Express + Socket.IO backend that coordinates edits and presence
- `src/tenantStore.js` — In-memory tenant/document store seeded with demo content
- `src/auditStore.js` — Writes audit events to `audit-events.jsonl`
- `frontend/src/App.jsx` — React UI + Socket.IO client
- `frontend/src/style.css` — Styles for the demo UI
- `PRD.md` — Product Requirements Document (assessment scope and acceptance criteria)

## Testing notes
- To quickly test programmatically, use the backend endpoints to list documents: `GET /tenants/:tenantId/documents`.
- The app uses a short debounce before broadcasting edits; this keeps the UI responsive while limiting event spam.

## Non-goals / Notes for reviewers
- This is a prototype for an interview assessment. It is not production hardened and does not include auth or persistent storage beyond simple JSON/audit logs.

If you want, I can add a short script to open two demo windows automatically or add deployment instructions.
