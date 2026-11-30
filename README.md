# Gradus academic workspace

Gradus is a responsive academic planning workspace with Vercel API routes for browser-bound workspace persistence, Google Gemini mentor replies, and Google Classroom, Calendar, and Gmail actions. Users can also configure Gemini, Claude, Groq, or an OpenAI-compatible AI provider directly in their browser. Login/signup and other provider integrations are not part of this phase.

## Run locally

Requirements: Node.js 20 or later. Vite runs the frontend only; use the Vercel CLI for the API.

```bash
npm install
npx vercel link
npx vercel dev
```

Create a local `.env.local` from [.env.example](./.env.example) and fill it with local development credentials before starting Vercel. `.env.local` is ignored by Git. `npm run dev` remains available for frontend-only work, but cloud sync and live provider APIs require the Vercel API routes and their environment variables. When cloud sync is unavailable, the workspace continues using browser storage; check **Settings → Data** for the current sync state and setup guidance.

On a fresh browser, onboarding collects the student's name, institution, degree, GPA goals, career goal, and target skill. Data is cached in browser storage and, when configured, synchronized to Neon. Existing sample workspaces remain available; use **Settings → Data → Reset demo** to restore the local seed content.

## Available screens

- Welcome / product landing and workspace onboarding (no authentication pages)
- Home dashboard and quick task creation
- Degree map with an expandable prerequisite tree, semester workspace, subjects, and topics
- Calendar and deadline management
- Learning path and local focus timer
- Sample MCQ practice with answer review
- AI mentor and assistant with workspace or subject context. Use server-side Gemini or configure Gemini, Claude, Groq, or an OpenAI-compatible provider in **Settings → AI & privacy**. The floating assistant launcher appears throughout the workspace except on Home, which has its own assistant entry.
- Tools catalog and custom external links
- Google OAuth connection, Classroom coursework import, Google Calendar sync for open tasks, and explicit Gmail sending (requires server setup)
- Analytics, notifications, settings, data export, help, and plan preview

Supplied artwork and the Gradus wordmark live in `public/assets/` and are served as static files; the branded favicon is served from `public/favicon.png`. Sample data is illustrative and is not an authoritative degree plan.

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Import this folder as a Vercel project. Use `npm run build` as the build command and `dist` as the output directory. Set the following variables under **Vercel Project → Settings → Environment Variables** (see [.env.example](./.env.example)):

- `DATABASE_URL`: Neon PostgreSQL connection string. The API creates its tables on first use.
- `INTEGRATION_SESSION_SECRET`: random secret of at least 32 bytes, used to derive anonymous browser ownership and sign OAuth state.
- `INTEGRATION_ENCRYPTION_KEY`: 32-byte key encoded as base64 or 64 hexadecimal characters. It encrypts workspace data and Google OAuth tokens using AES-256-GCM. Keep it private and stable; rotating it requires reconnecting Google and makes previously encrypted workspace data unreadable.
- `GEMINI_API_KEY`: Google AI Studio API key. It is read only by Vercel functions and is never sent to the browser or stored in workspace data.
- `GEMINI_MODEL`: optional Gemini model code; defaults to `gemini-3.6-flash`.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: OAuth web application credentials from Google Cloud.
- `GOOGLE_REDIRECT_URI`: exact deployed callback URL, `https://your-domain.example/api/integrations/google/callback`.
- `APP_ORIGIN`: public app origin, for example `https://your-domain.example`.

Add the Gemini key through Vercel's Environment Variables page or `vercel env add GEMINI_API_KEY`. **Do not commit, paste into source code, or deploy a `.env` file.** The key previously pasted into chat should be revoked and replaced before configuring Vercel. To use Vercel CLI locally, put a separate development key in your ignored `.env.local`.

Alternatively, a user can set a Gemini, Claude, Groq, or OpenAI-compatible API key in **Settings → AI & privacy**. These browser-provider keys are stored in that browser's local storage, separately from workspace data, and are not sent to Gradus API routes or Neon. Prompts, recent conversation history, and selected academic context are sent directly from the browser to the chosen provider. For Gemini, enable the key for the Gemini API; if using website/referrer restrictions, allow the exact origin shown in AI settings. Browser storage is not a secure vault: site JavaScript can access the key, provider CORS policies may block requests, and provider usage may incur charges. Use restricted keys with low quotas and remove them when no longer needed. Anthropic browser access is explicitly enabled, which exposes the key to browser code. Groq uses its OpenAI-compatible chat-completions API and a model ID available to the user's Groq account.

In Google Cloud Console, enable the Google Classroom API, Google Calendar API, and Gmail API. Configure an OAuth consent screen and a Web application OAuth client. Add the exact callback URL above as an authorized redirect URI. The app requests OpenID/email, read-only Classroom coursework, Calendar event management, and Gmail send scopes. Configure the consent screen and publishing status to meet Google's requirements for your intended audience; Gmail and Classroom scopes may require review or a Workspace administrator's approval.

The Tools page lets a user import due-dated coursework into the active workspace (repeated imports are deduplicated), sync open tasks to the primary Google Calendar, and compose and send Gmail. These are explicit user actions. Calendar events are matched by a private Gradus task ID so re-syncs update existing events. Workspace data and OAuth tokens are encrypted before storage in Neon.

The app intentionally has no login/signup in this phase. A random HTTP-only browser cookie identifies the anonymous workspace; clearing that cookie loses access to that browser-bound cloud record, and it cannot be recovered or accessed from another device. This is not a substitute for production user accounts.

Workspace sync status is available in **Settings → Data**: **Synced**, **Checking**, **Local only**, or **Conflict**. When the Vercel API or Neon database is unavailable, changes are saved only in the current browser and are not guaranteed to upload later. Export local changes from **Settings → Data** before clearing browser storage, switching devices, or restoring cloud sync.

Mentor prompts and a limited academic context (profile goals, GPA targets, the active workspace or selected subject, and up to five upcoming tasks) are sent to the active provider when a user submits a prompt. Browser-provider requests go directly from the user's browser; server-side Gemini requests pass through the Vercel API. Chat history is held in page memory and is not stored server-side. The server API limits message sizes and requests per browser session. AI responses can be inaccurate; verify academic decisions with your institution. The assistant does not autonomously send emails or change calendars.

WhatsApp, Instagram, Outlook, Notion, Trello, GitHub actions, and billing are not connected. They require separate provider app credentials and/or business-account setup.
