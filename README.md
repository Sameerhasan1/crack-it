# crack_it 🎯

> AI-powered interview copilot — real-time Q&A detection, voice input, system audio capture, code answers, resume analysis, authentication, and a fully responsive UI.

## Stack
- **Next.js 14** (App Router) · **Tailwind CSS** · **Supabase** (auth + DB, free tier)
- **Gemini 2.5 Flash** (AI, free tier) · **Web Speech API** (mic + TTS, browser-native)
- **Vercel** (deployment, free tier)

---

## Features

- 🔐 **Login / Signup / Password reset** — Supabase Auth, sessions scoped per user (RLS-enforced)
- 📱 **Fully responsive** — works on phone, tablet, and desktop with a collapsible sidebar system
- 🎙️ **Smart mic input** — auto-detects when you stop talking (silence detection)
- 🔊 **System audio capture** — captures audio playing from your PC (Zoom/Meet via "Share Tab Audio") and transcribes it
- 🎯 **Live Interview Mode** — dual capture (system audio + solo mic practice), toggle for AI voice on/off
- 🔍 **Auto question detection** — flags questions in real time
- 💻 **Code blocks** — syntax-highlighted with copy button
- 📋 **Q&A Transcript panel** — live running transcript, collapsible on all screen sizes
- 🔇 **Global mute toggle**
- 📄 **Resume upload** — PDF/TXT analyzed by Gemini (via `unpdf`, no native worker issues)
- 📝 **JD paste** — tailor answers to a job description
- 3 **Modes** — General Chat, Interview Prep, Domain Q&A
- 💾 **Supabase backend** — full session + message history, scoped per user
- ⬇️ **Export** — download full session transcript as `.txt`

---

## Responsive Layout — How It Works

**Desktop (>900px):** Both sidebars are visible by default. Click the hamburger icon (☰) in the top bar to collapse the left menu, or the panel icon on the right to collapse the Q&A transcript — each one smoothly shrinks its grid column to 0 width, exactly like Claude's own sidebar behavior. Click again to bring it back.

**Tablet / Phone (≤900px):** Sidebars become slide-in overlays instead of fixed columns. Tap the hamburger to slide the mode/resume/JD panel in from the left; tap the panel icon to slide the Q&A transcript in from the right. A dark backdrop appears behind them — tap it (or the ✕ inside the panel) to close. Only one experience adjustment: on load, both panels start closed on small screens so the chat has full width immediately.

No separate mobile app or breakpni is needed — it's the same codebase, same components, just CSS media queries switching between "grid column" and "fixed overlay" behavior at 900px.

---

## System Audio Capture — Important Reality Check

Browsers will **never** let a website silently listen to your speakers — that's an intentional, non-negotiable security boundary, not a limitation of this app. The only sanctioned way to capture system audio is `getDisplayMedia()`, the same API behind every legitimate screen-recording/meeting-transcription tool (Otter.ai, Zoom's own recorder, etc).

When you click **"Capture Interviewer Audio"**:
1. Chrome/Edge shows its native "Share your screen" dialog — this dialog and the "Sharing this tab" banner that follows **cannot be hidden or suppressed by any website**, including this one.
2. Pick the **browser tab or screen that's actually playing the interviewer's audio** (e.g. the Zoom/Meet tab), not crack_it's own tab.
3. Make sure to tick **"Share tab audio"** / **"Share system audio"** in that dialog.
4. Once shared, crack_it transcribes that stream exactly like it transcribes your mic.

Chrome/Edge only — Safari and Firefox don't yet support audio in `getDisplayMedia`.

---

## Setup

### 1. Install
```bash
npm install
```

### 2. Supabase
1. [supabase.com](https://supabase.com) → New Project
2. **SQL Editor** → paste and run `supabase-schema.sql`
3. **Authentication → URL Configuration** → Site URL `http://localhost:3000`, redirect URL `http://localhost:3000/auth/callback`
4. **Settings → API** → copy your URL and anon key

### 3. Gemini API Key
[aistudio.google.com](https://aistudio.google.com) → Get API Key (free)

### 4. Environment Variables
```bash
cp .env.local.example .env.local
```
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
GEMINI_API_KEY=your_gemini_key
```

### 5. Run
```bash
npm run dev
```
Visit `http://localhost:3000` — you'll be redirected to `/login` first.

---

## Deploy to Vercel

```bash
git init
git add .
git commit -m "crack_it"
```
Push to GitHub, then at [vercel.com](https://vercel.com):
1. **Add New Project** → import your GitHub repo
2. Add the same 3 environment variables in **Settings → Environment Variables**
3. Deploy

After deploy, go back to **Supabase → Authentication → URL Configuration** and add your production URL (`https://your-app.vercel.app`) as both Site URL and a redirect URL (`https://your-app.vercel.app/auth/callback`) — otherwise login/signup emails will redirect to localhost.

---

## Project Structure
```
middleware.ts                  # Auth guard
app/
  login/page.tsx               # Login / Signup / Forgot password
  auth/callback/route.ts       # Auth redirect handler
  api/
    chat/route.ts              # Gemini streaming chat
    analyze-resume/route.ts    # PDF → text (unpdf) → Gemini analysis
  components/
    Sidebar.tsx                # Mode selector, resume, JD — now with close button for mobile
    TopBar.tsx                 # Hamburger + right-panel toggle + mute/export/logout
    MessageBubble.tsx
    ChatInput.tsx
    TranscriptPanel.tsx        # Now with close button for mobile
    LiveInterviewMode.tsx      # System audio + mic dual capture, responsive button wrap
  hooks/
    useAppState.ts
    useMic.ts
    useSmartMic.ts
    useSystemAudio.ts
  lib/
    supabase.ts
    browser-client.ts
    gemini.ts
  globals.css                  # Responsive grid/overlay sidebar system lives here
```
