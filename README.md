# Beware 🛡️ — Pause. Listen. Stay Safe.

Beware is an AI-powered digital safety assistant for elderly people, first-time smartphone users and students.
Beware has three checkers:

1. **Message checker**: paste an SMS, WhatsApp message or email.
2. **Phone call checker**: type what a caller said. It reports who the caller claimed to be and what they wanted, plus signs of pretending, threats and pressure tactics. (Beware does not listen to calls or try to detect cloned voices.)
3. **Website link checker**: paste a link. Rule-based checks flag look-alike brands, fake "gov" sites, IP addresses, punycode, `@` tricks, link shorteners, free hosting, risky endings like `.xyz`, app downloads and more. Gemini explains the findings in plain English. **The link is never opened.** Links found inside messages are checked automatically too.

At its core is the **Psychological Manipulation Detector** (Beware's main differentiator). For every message or call it:

- checks for the **six manipulation techniques** (Fear, Urgency, Authority, Secrecy, Emotional manipulation, Financial pressure), each with:
  - a strength rating (mild, moderate or strong)
  - a quote from the user's text, checked to confirm it really appears there
  - a plain-English "how it works on you" explanation
  - a "how to protect yourself" tip
- highlights each trick's words in the user's own text, colour-coded by technique,
- summarises the scammer's overall strategy in one or two sentences.

**SOS – Get help now.** High and Critical results (for messages, calls and links) show an SOS panel straight away. A red **SOS** button in the header opens a help page at any time. The panel offers:

- a one-tap call or text to a **trusted person** (saved only on the device, in `localStorage`)
- the **urgent "lost money?" number** for the user's country: 1930 in India, 159 in the UK, or your bank
- **Share this warning** (Web Share API, or copy as a fallback)
- **Copy report details**: a ready-to-paste report built on the device
- **official reporting channels** by country:
  - India: cybercrime.gov.in, Chakshu on Sancharsaathi, 112
  - UK: Report Fraud 0300 123 2040, forward texts to 7726, 999
  - US: FTC, IC3, 7726, 911

Beware never calls, texts or reports anything itself. Every action needs the user's own tap. The spoken warning for high-risk results ends by pointing to the SOS section.

It also:
- assigns a **risk level** (Low / Medium / High / Critical) with a 0–100 score and the reason behind it,
- explains it in **very simple** or **detailed** language,
- gives practical **next steps**,
- and **automatically reads a calm voice warning** aloud as soon as the analysis is ready (Pause / Stop / Replay, with a "Play Warning" fallback).

It also includes an interactive **scam simulator** with five fictional scenarios.

| Layer | Tech |
|---|---|
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS v4, Lucide icons, React Router |
| Backend | Python 3.12, FastAPI, httpx, Pydantic |
| AI | Google Gemini API (REST, structured JSON output via `responseSchema`) |
| Voice | Browser Web Speech API (`speechSynthesis`) |
| Hosting | **Vercel**: two projects from one GitHub repo (static frontend + Python serverless API) |
| Database | None needed: by design nothing is stored on the server (privacy). The trusted contact and Simple/Detailed preference live in the user's browser. |

### Deployment architecture

```
                 GitHub repo (one)
                 ├── frontend/  ──►  Vercel project "beware-web"  (static site, global CDN)
                 └── backend/   ──►  Vercel project "beware-api"  (FastAPI as a serverless function)

Browser ── https://beware-web.vercel.app ──(fetch VITE_API_URL)──► https://beware-api.vercel.app/api/*
                                                                     │  (only origins in ALLOWED_ORIGINS)
                                                                     └──► Google Gemini (GEMINI_API_KEY, server-side only)
```

Why two projects instead of one? Vercel runs FastAPI with zero config. But when FastAPI is a dependency in the same project as a static site, Vercel's Python framework preset handles *every* request, which would swallow the website. Separate projects use each preset exactly as Vercel documents it, keep the Gemini key isolated in the API project, and need no extra glue.

### Folder structure

```
Beware/
├── .gitignore
├── .env.example                 # overview of every environment variable
├── README.md
├── backend/                     # ── Vercel project "beware-api" (Root Directory = backend)
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app: /api/analyze, /api/analyze-url, /api/health, CORS
│   │   ├── gemini_client.py     # Gemini REST calls, model fallback, error mapping
│   │   ├── prompt.py            # System prompts + JSON schemas (prompt-injection safe)
│   │   ├── url_check.py         # Rule-based link analysis (never visits the URL)
│   │   └── schemas.py           # Pydantic request/response models
│   ├── tests/test_api.py        # 30 pytest tests (Gemini mocked only inside tests)
│   ├── pyproject.toml           # Vercel entrypoint (app.main:app) + dependencies
│   ├── requirements.txt         # runtime dependencies (what Vercel installs)
│   ├── requirements-dev.txt     # + uvicorn, pytest for local use
│   ├── .python-version          # 3.12
│   ├── vercel.json              # maxDuration 120s, excludes tests from the bundle
│   └── .env.example
└── frontend/                    # ── Vercel project "beware-web" (Root Directory = frontend)
    ├── src/
    │   ├── pages/               # Home, Check (message/call/link), Results, Practice, About, SOS
    │   ├── components/          # ManipulationDetector, VoiceAssistant, LinkCheck, SosPanel, ...
    │   ├── hooks/useSpeech.ts   # auto-speak, chunking, pause/resume, autoplay-block detection
    │   ├── lib/                 # API client, types, context, report builder, trusted contact
    │   └── data/                # fictional examples, simulator scenarios, helplines
    ├── public/favicon.svg
    ├── index.html
    ├── package.json / package-lock.json
    ├── tsconfig.json
    ├── vite.config.ts           # fails a Vercel build if VITE_API_URL is missing/localhost
    ├── vercel.json              # Vite build + SPA rewrites (deep links like /results work)
    └── .env.example
```

---

## 1. Get a Gemini API key

1. Go to <https://aistudio.google.com/apikey> and create a key (free tier is fine).
2. Keep it secret. It only ever goes in `backend/.env` (local) or in the **beware-api** Vercel project's environment variables. Never put it in the frontend or commit it.

## 2. Run locally (Windows PowerShell)

**Backend** (terminal 1):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
Copy-Item .env.example .env
notepad .env        # paste your key into GEMINI_API_KEY=...
uvicorn app.main:app --reload --port 8000
```

Check it at <http://localhost:8000/api/health>. `"ai_configured": true` means the key was loaded. API docs are at <http://localhost:8000/docs>.

**Frontend** (terminal 2):

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. In development, Vite forwards `/api/*` to `http://localhost:8000`, so no frontend `.env` is needed.

> macOS/Linux: activate the venv with `source .venv/bin/activate` and use `cp .env.example .env`.

**Tests:**

```powershell
cd backend
python -m pytest -q
```

## 3. API

`POST /api/analyze` (messages and calls)

```json
{ "text": "Your account will be blocked...", "mode": "simple", "source": "message" }
```

`source` is `"message"` or `"call"`.

Response (always all six techniques, in order):

```json
{
  "risk_level": "Critical",
  "risk_score": 91,
  "risk_reason": "...",
  "short_warning": "...",
  "simple_explanation": "...",
  "detailed_explanation": "...",
  "detected_manipulation_tactics": [
    { "technique": "Fear", "detected": true, "evidence": "your account will be BLOCKED", "explanation": "..." }
  ],
  "manipulation_summary": "They scare you with a blocked account, then rush you...",
  "sender_analysis": {
    "claimed_identity": "SBI Bank", "what_they_want": "Your OTP",
    "impersonation_signs": ["..."], "threats": ["..."], "pressure_tactics": ["..."]
  },
  "link_checks": [ { "url": "http://sbi-kyc-update.co/verify", "registered_domain": "sbi-kyc-update.co", "flags": [], "risk_level": "High", "risk_score": 67 } ],
  "evidence": ["..."],
  "safety_recommendations": ["..."],
  "voice_warning_script": "Hello! Please don't panic...",
  "disclaimer": "...",
  "mode": "simple",
  "source": "message"
}
```

Each technique also has `intensity` (`none`, `mild`, `moderate` or `strong`), `evidence_in_text` and `counter_tip`.

`POST /api/analyze-url` (links)

```json
{ "url": "http://sbi-kyc-update.co/verify", "mode": "simple" }
```

It returns the rule-based findings (`registered_domain`, `flags[]` with `severity`/`title`/`detail`, `risk_level` and `risk_score`), plus `short_warning`, `simple_explanation`, `safety_recommendations` and `voice_warning_script` from Gemini. If Gemini is unavailable, a plain explanation is written from the rule results instead (`ai_explained: false`), so link checks still work without the AI.

Errors return `{ "detail": "<friendly message>" }` with status `422` (empty, too short or over 5,000 characters), `503` (missing or rejected API key), `429` (Gemini rate limit), `504` (timeout) or `502` (invalid AI response or network failure).

**How the result is made trustworthy:** Gemini is forced to return JSON matching a schema. The backend then checks that output again. A technique without a quoted piece of evidence is set to "not detected", and missing techniques are filled in. The score is clamped to its level's band (Low 0–24, Medium 25–49, High 50–74, Critical 75–100). Fallback text is used for any empty fields.

## 4. Deploy to GitHub and Vercel

### Environment variables to configure in Vercel

| Vercel project | Variable | Required | Example value | Notes |
|---|---|---|---|---|
| **beware-api** | `GEMINI_API_KEY` | ✅ | `AIza…` (your key) | Secret. Server-side only. |
| **beware-api** | `ALLOWED_ORIGINS` | ✅ | `https://beware-web.vercel.app` | Your frontend URL(s), comma-separated, no trailing slash. |
| beware-api | `ALLOWED_ORIGIN_REGEX` | optional | `https://beware-web-[a-z0-9-]+\.vercel\.app` | Lets Vercel *preview* deployments of the frontend call the API. |
| beware-api | `GEMINI_MODEL` | optional | `gemini-flash-latest` | Default shown. |
| beware-api | `GEMINI_TIMEOUT_SECONDS` | optional | `40` | Per Gemini request. |
| beware-api | `LOG_LEVEL` | optional | `INFO` | |
| **beware-web** | `VITE_API_URL` | ✅ | `https://beware-api.vercel.app` | Your backend URL, https, no trailing slash. Not a secret (it's public in the browser). |

`VITE_API_URL` is baked into the frontend **at build time**. If you change it, redeploy the frontend. Changes to backend variables also need a backend redeploy.

### Step 1: Push to GitHub

1. Create an **empty** repository on GitHub (no README or .gitignore), e.g. `beware`.
2. In PowerShell, from the `Beware` folder:

```powershell
git add .
git status
```

Check that `git status` lists **no** `.env`, `.venv`, `node_modules` or `dist` (they're excluded by `.gitignore`). Then:

```powershell
git commit -m "Beware: AI scam and manipulation detector"
git branch -M main
git remote add origin https://github.com/<your-username>/beware.git
git push -u origin main
```

### Step 2: Deploy the backend (beware-api)

1. Go to <https://vercel.com/new>, sign in with GitHub, and **import** your `beware` repo.
2. **Project Name:** `beware-api`.
3. **Root Directory:** click *Edit* → choose `backend`. Vercel detects **FastAPI** (Python 3.12).
4. Open **Environment Variables** and add `GEMINI_API_KEY`. Add `ALLOWED_ORIGINS` = `https://beware-web.vercel.app` now (you can correct it after step 3).
5. Click **Deploy**. When it finishes, open `https://beware-api.vercel.app/api/health` (use your real domain from the dashboard). You should see `"status":"ok"` and `"ai_configured":true`.

### Step 3: Deploy the frontend (beware-web)

1. Go to <https://vercel.com/new> again and import the **same** repo.
2. **Project Name:** `beware-web`.
3. **Root Directory:** `frontend`. Vercel detects **Vite**. Build settings come from `frontend/vercel.json`.
4. Add the environment variable `VITE_API_URL` = your backend URL from step 2, e.g. `https://beware-api.vercel.app`.
5. Click **Deploy**. The build deliberately **fails** with a clear message if `VITE_API_URL` is missing or points at localhost.

### Step 4: Connect them

1. Copy the frontend's production domain (e.g. `https://beware-web.vercel.app`).
2. In **beware-api → Settings → Environment Variables**, make sure `ALLOWED_ORIGINS` is exactly that URL (add any custom domain too, comma-separated). Optionally add `ALLOWED_ORIGIN_REGEX` for preview URLs.
3. **beware-api → Deployments → ⋯ → Redeploy**, so the new value takes effect.
4. Open `https://<backend>/api/health`. `allowed_origins` should list your frontend URL.

### Step 5: Check the live site

On the public frontend URL, test:
- **Check → Message:** tap an example, then **Check for Scam**. You should get a result with highlighted tricks and the voice warning.
- **Check → Phone call** and **Check → Website link**.
- **SOS**, **Practice**, and reloading a deep link like `/check?type=link` (it should not 404).

If a check fails, see Troubleshooting below.

Every `git push` to `main` redeploys both projects automatically. Pull requests get preview deployments.

### Troubleshooting

| Symptom | Fix |
|---|---|
| "We could not connect to the Beware service" | Usually CORS: `ALLOWED_ORIGINS` doesn't exactly match the frontend URL (check https, no trailing slash), or the backend wasn't redeployed after changing it. Check `/api/health`. |
| "The scam checker is not set up yet…" | `GEMINI_API_KEY` is missing in beware-api. Add it and redeploy. |
| "The AI took too long…" | Gemini was slow. Try again. The function allows 120 s (`backend/vercel.json`). |
| "We received an unexpected answer" | `VITE_API_URL` points at the wrong place (e.g. the frontend itself). Fix it and redeploy the frontend. |
| Frontend build fails mentioning `VITE_API_URL` | Set it in beware-web's environment variables and redeploy. |

### What gets pushed and what is excluded

**Pushed:** everything under `frontend/src`, `frontend/public`, `backend/app`, `backend/tests`, plus `frontend/{index.html, package.json, package-lock.json, tsconfig.json, vite.config.ts, vercel.json, .env.example}`, `backend/{pyproject.toml, requirements.txt, requirements-dev.txt, .python-version, vercel.json, .env.example}`, and the root `.gitignore`, `.env.example` and `README.md`.

**Excluded by `.gitignore`:** `.env` / `.env.*` (except `.env.example`), keys/credentials, `node_modules/`, `dist/`, `*.tsbuildinfo`, `.venv/`, `__pycache__/`, `.pytest_cache/`, local databases (`*.db`, `*.sqlite*`), logs and temp files, `.vercel/`, `.claude/`, editor and OS files.

## 5. Security & privacy

- The Gemini key lives only in the backend environment (the beware-api Vercel project). The frontend never sees it, and no `VITE_*` variable contains a secret.
- CORS only allows the frontend origins you list in `ALLOWED_ORIGINS`, so other websites can't use your API (and your Gemini quota) from a browser.
- No database is used: nothing the user submits is stored.
- Messages are not stored anywhere. Logs record only the mode, the message length and the risk level, never the content.
- Results stay in browser memory only; only the Simple/Detailed preference is saved in `localStorage`.
- The message is wrapped in delimiters and marked as untrusted data in the system prompt; delimiter look-alikes inside the message are neutralised. Instructions hidden in a message are flagged rather than followed.
- Links are never visited. Beware does not intercept calls, SMS or WhatsApp; users choose what to submit.
- Beware reports **warning signs, not proof**, and says so on every result.

## 6. Voice assistant notes

- Speech starts automatically when a result arrives. A ref keyed to each result stops it from repeating on re-renders, and any earlier speech is cancelled first.
- When the user taps **Check for Scam**, a silent utterance is spoken during the tap. This unlocks speech in Safari/iOS before the network request starts.
- Long scripts are split into sentence chunks to avoid Chrome's ~15-second cut-off.
- If the browser blocks autoplay (no `start` event within 2.5 s, or a `not-allowed` error), a prominent **Play Warning** button and a "tap once" explanation appear. The warning text always stays visible.
- The voice is chosen from calm English voices (e.g. Microsoft Aria/Jenny, Google UK English Female, Samantha) and speaks at 0.88× in Simple Mode and 0.95× in Detailed Mode. Voice quality depends on what the device has installed.

## 7. Known limitations

- AI can be wrong. Treat results as guidance.
- The API has no login or rate limiting. CORS stops other *websites*, but a determined person could still call the API directly and use up your Gemini quota. For a public launch, add rate limiting (e.g. Vercel Firewall rules) and set a usage cap on your Gemini key in Google AI Studio.
- Some Gemini model names change over time. If you see "model not available", set `GEMINI_MODEL` to a current Flash model from <https://ai.google.dev/gemini-api/docs/models>. If a model is missing, overloaded (503) or times out, the server automatically moves on to `gemini-flash-latest`, then `gemini-flash-lite-latest`. (`gemini-2.5-flash` is no longer available to new API keys.)
- An analysis usually takes 20–40 seconds (up to about a minute when Gemini is busy), mostly waiting on the Gemini API.
- `speechSynthesis.pause()` is unreliable for some network voices on Android Chrome. Stop and Replay always work.
