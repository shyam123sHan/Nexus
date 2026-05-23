# Nexus — Frontend Demo UI (Vite + React)

> **⚠️ DEMO ONLY — Not for production use**  
> This is a **frontend-only UI prototype** with **no backend, no real authentication, and no persistent storage**.  
> This code is for demonstration and learning purposes only.

## Project Overview

Nexus is a single-page React application that simulates a social/productivity platform UI.

It includes:
- Styled sidebar + topbar navigation
- Multiple demo pages (landing, explore, communities, messages, notifications, profile, AI assistant, etc.)
- **Mock data** — all content is hardcoded and local-only
- **UI interactions** — like/save/create post behavior is simulated in React state (not persisted)
- **Demo AI responses** — generated locally from predefined templates (no external API calls)

## Features

### Demo Social Feed
- Post list with mock data
- Like/save UI (simulated, not persisted)
- Comment threading (UI-only)

### Demo Communities
- Community list and join toggles (simulated)
- Community detail view

### Demo Messages & Notifications
- Message thread simulation
- Notification list (UI-only)

### Demo Profile & "Authentication"
- **Frontend-only login/register screens** (no real auth, no storage)
- Demo profile editing
- All session data is **in-memory only** and resets on page refresh

### Demo AI Assistant
- Pre-generated AI response examples
- Local keyword matching (not real ML)
- No external API calls

## Tech Stack

- **React 18**
- **Vite** (dev server + build)
- No backend frameworks
- No external API integrations

## File Structure

```
.
├── index.html          # HTML shell
├── main.jsx            # React entry point
├── shyam.jsx           # All UI components and app logic
├── vite.config.js      # Vite configuration
├── package.json        # Dependencies
└── README.md           # This file
```

## Installation

### Prerequisites
- Node.js + npm

### Setup
```bash
npm install
```

## Running Locally

```bash
npm run dev
```

Visit `http://127.0.0.1:5173` in your browser.

## Build Process

```bash
npm run build
```

This generates static files in the `dist/` folder.

## Important Notes

⚠️ **This is a demo UI only.**

- **No real authentication** exists
- **No backend** means no server-side security
- **No data persistence**
- **No real secrets** exist in this codebase
- **Not suitable for production use**

Users should **never** assume this is a production-ready, secure application.

## Session Management

- All session state is **in-memory only** within React state
- **No data persists** after page refresh
- Login/register screens are UI mockups for demonstration
- This is **not real authentication** and should never be used in production

## Demo AI System

- AI responses are generated locally from predefined templates
- No real AI/ML, no external API calls
- Keyword-based response selection for demonstration only

## Production Deployment

⚠️ **This code is a demo. Do not deploy as-is for production use.**

If you want to create a **production version**, you will need:
1. A real backend for authentication and data persistence
2. Secure API endpoints for all features
3. Server-side validation and authorization
4. Proper secret/credential management (never expose in frontend)
5. Database integration
6. Real AI/provider integration through a secure backend proxy

## Future Improvements

- Split `shyam.jsx` into smaller component files
- Add React Router for proper navigation
- Add form validation and input sanitization
- Build a secure backend for real functionality

## Security

This code contains **no secrets, API keys, or sensitive credentials**.

If you extend this project in the future:
- **Never store secrets in frontend code**
- **Never expose API keys in the browser**
- **Always authenticate through a secure backend**
- **Use environment variables for sensitive data** (backend only)

## License

Demo project for educational purposes only.
