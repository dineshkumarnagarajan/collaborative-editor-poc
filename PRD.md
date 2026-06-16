# Product Requirements Document

## Project
Collaborative editor proof of concept

## Objective
Build a small, local proof-of-concept for real-time collaborative editing in a single repository. The app should demonstrate the core experience of multiple users editing the same document together with live updates, active user presence, and cursor sharing.

## Problem Statement
Most collaboration demos rely on cloud services or complex infrastructure. This project is intended to show the essential collaborative flow with minimal dependencies by using a local Node.js backend and a lightweight frontend.

## Key Requirements
- Real-time document sync between browser windows
- Live updates on text content as users type
- Active collaborator presence display
- Cursor update broadcast and simple cursor rendering
- Tenant/document separation in memory for demo purposes
- No manual submit button for document changes
- Local server implementation without AWS dependencies

## Success Criteria
- Two browser windows can edit the same document and see changes immediately
- Active collaborator list updates when users join/leave
- Cursor positions are visible for other active collaborators
- UI is clean, minimal, and clearly built by a developer rather than a generic template
- The app can be started locally using the existing Node/Vite configuration

## Non-Goals
- Full production-ready security or authentication
- Rich text editing or complex operational transformation
- Persisting documents across restarts beyond in-memory or simple JSON storage
- Multi-tenant isolation beyond the demo tenant abstraction

## User Flow
1. User opens the app in one browser window.
2. User opens the app in a second browser window with a different `userId` query parameter.
3. Both windows connect to the local backend.
4. Typing in one window immediately updates the other.
5. Each window shows the other active user and cursor movement.

## Technical Details
- Frontend: Vite + React + Socket.IO client
- Backend: Express + Socket.IO server
- Local document store in memory
- Cursor and edit events exchanged over WebSocket
- Optional Docker support for containerized local execution

## Constraints
- Keep the implementation simple and easy to review
- Preserve the current repo structure
- Prefer local mock services over remote dependencies

## Notes
This PRD is intended to guide the current interview assessment work and keep the scope focused on a functional collaborative editing prototype.