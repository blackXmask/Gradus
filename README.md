# Gradus frontend preview

Gradus is a responsive, desktop-first academic planning workspace based on the supplied software requirements specification and UI references. This repository currently contains the frontend only. Login, signup, cloud sync, document parsing, real AI, OAuth connections, and billing are intentionally not implemented.

## Run locally

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

Vite prints a local URL (normally `http://localhost:5173`). On a fresh browser, required onboarding collects the student's name, institution, degree, achieved and target GPA, career goal, and a skill to build before creating a workspace. The dashboard and mentor then show a profile-based roadmap preview, and these goals can be edited in **Settings → Profile**. Existing sample workspaces remain available from the welcome page. Interactive changes are saved in the current browser using `localStorage`; use **Settings → Data → Reset demo** to restore the seed content.

## Available screens

- Welcome / product landing and workspace onboarding (no authentication pages)
- Home dashboard and quick task creation
- Degree map with an expandable prerequisite tree, semester workspace, subjects, and topics
- Calendar and deadline management
- Learning path and local focus timer
- Sample MCQ practice with answer review
- AI mentor and floating assistant previews with profile-aware sample guidance and provider settings
- Tools catalog and custom external links
- Analytics, notifications, settings, data export, help, and plan preview

Supplied artwork and the Gradus wordmark live in `public/assets/` and are served as static files. Sample data is illustrative and is not an authoritative degree plan.

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Import this folder as a Vercel project. Vercel detects the Vite app automatically; use `npm run build` as the build command and `dist` as the output directory. No environment variables or backend services are required for this frontend preview.

The personalized roadmap and mentor responses are local previews, not live AI recommendations. The assistant's Gemini, Claude, and OpenAI-compatible settings are also UI previews only: no provider calls are made. API keys entered there remain in component memory only, are not saved or sent, and are cleared when the assistant closes. Before enabling live AI, connect a backend and keep provider secrets server-side. The current local demo storage is not suitable for sensitive or production data.
