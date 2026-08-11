# AgriSaarthi AI 🌿

**AI Crop Intelligence & Climate Resilience Platform**

AgriSaarthi AI is an end-to-end climate-smart crop pathology web application. Upload or capture a crop leaf photo, and the platform automatically detects the crop species, diagnoses diseases, fetches real-time 72-hour hyper-local weather, and delivers a safe-to-act advisory — telling farmers *what* to do and *when* to safely act.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

### Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd crop-advisor

# 2. Setup Backend
cd backend
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
npm install
npm run dev   # Runs on http://localhost:3001

# 3. Setup Frontend (new terminal)
cd ../frontend
npm install
npm run dev   # Runs on http://localhost:5173
```

### Environment Variables

| Variable | Description | Required |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key for vision + advisory | ✅ Yes |
| `PORT` | Backend server port (default: 3001) | No |
| `MOCK_MODE` | Set to `true` to skip real AI calls and use mock data | No |
| `CORS_ORIGIN` | Frontend origin for CORS (default: http://localhost:5173) | No |

> **Security note**: The `.env` file is git-ignored and never committed. API keys only live in `backend/.env` and are never exposed in frontend code or browser dev tools.

---

## 🧪 Running Tests

```bash
cd frontend
npm test         # Run all tests once
npm run test:watch  # Watch mode
```

Test coverage includes:
- Home page renders brand name and CTA
- Diagnose view renders upload and camera buttons
- Form validation shows error when submitting without a photo
- Advisory view shows empty state without diagnosis data
- Language toggle switches UI to Telugu

---

## 🔁 Manual Test Cases

Use this checklist to verify the complete end-to-end flow before submission:

### Test 1: Full Diagnosis Flow (Upload)
| Step | Expected Result | ✅ |
|---|---|---|
| Open http://localhost:5173 | Home page loads, brand header visible | |
| Click "Diagnose" in nav | Diagnose view opens with upload + camera buttons | |
| Click "Upload / Browse Image" | File picker opens | |
| Select a clear leaf photo | Preview shows in upload box | |
| Click "Use My Location" | Lat/Lng fields auto-fill with GPS coordinates | |
| Select a growth stage pill | Pill highlights as selected | |
| Click "Analyze Crop & Detect Species →" | Loading animation plays with 5 progress steps | |
| Wait for result | Advisory view auto-opens | |
| Check "AI Detected Crop" badge | Shows correct detected crop (e.g. "Tomato") | |
| Check disease name | AI diagnosis name displayed with confidence % | |
| Check WHAT / WHEN / AVOID cards | Three recommendation blocks visible | |
| Check "🌦️ Climate Reasoning" card | Shows humidity %, rain %, wind speed with color codes | |
| Check AI Weather Assessment text | Sentence from AI explaining weather risk visible | |
| Check Recommended Action Window | Specific time slot from forecast displayed | |
| Check Treatment Guidance (01–04) | Four treatment stage cards visible | |

### Test 2: Camera Capture Flow
| Step | Expected Result | ✅ |
|---|---|---|
| Click "📷 Open Live Camera" | Camera permission prompt appears | |
| Allow camera access | Live video stream shows in modal | |
| Click "📸 Capture Photo" | Still image shown in place of live feed | |
| Click "✓ Use This Photo" | Modal closes, preview shows in upload box | |
| Submit for diagnosis | Proceeds to analysis normally | |
| Press Escape key | Camera modal closes | |

### Test 3: Accessibility & Keyboard Navigation
| Step | Expected Result | ✅ |
|---|---|---|
| Tab through the home page | All nav buttons, CTA reachable | |
| Tab to language toggle | Focus visible, pressing Enter toggles language | |
| Tab to theme toggle | Focus visible, pressing Enter toggles theme | |
| Open camera modal, Tab around | Focus stays within modal | |
| Press Escape | Modal closes | |
| Open Expert modal, Tab around | Focus stays within modal, Escape closes it | |

### Test 4: Language Toggle (Telugu)
| Step | Expected Result | ✅ |
|---|---|---|
| Click "English | తెలుగు" button | UI switches to Telugu | |
| Check nav labels | All nav items in Telugu script | |
| Check diagnose form | Labels and buttons in Telugu | |
| Toggle back to English | UI returns to English | |

### Test 5: Security Verification
| Step | Expected Result | ✅ |
|---|---|---|
| Open DevTools → Network tab | Submit a diagnosis | |
| Inspect the `/api/diagnose` request | No API key in request headers or body | |
| Inspect the response | No API key in response data | |
| View Page Source (Ctrl+U) | No `GEMINI` or `AIza` strings in page source | |
| Run `git status` | `.env` not listed as tracked file | |

### Test 6: Advisory Download
| Step | Expected Result | ✅ |
|---|---|---|
| After diagnosis, click "Download Advisory Report (PDF/Print)" | Print dialog opens with formatted report | |
| Check report content | Crop name, diagnosis, weather window, treatment stages all present | |

### Test 7: Scan History
| Step | Expected Result | ✅ |
|---|---|---|
| Complete 2 diagnoses | Both appear in History tab | |
| Click "View Advisory" on a history item | Advisory view opens with that scan's data | |
| Click "Delete Record" | Item removed from history list | |
| Refresh page | History persists (stored in localStorage) | |

---

## 🏗️ Architecture

```
crop-advisor/
├── backend/           # Node.js + Express API server
│   ├── server.js      # Main API entry point (/api/diagnose, /api/health)
│   ├── .env           # 🔒 Secret keys (never committed to git)
│   ├── .env.example   # Template for required env vars
│   └── services/
│       ├── gemini.js  # Gemini AI model setup
│       ├── vision.js  # Crop auto-detection + disease diagnosis
│       ├── weather.js # Open-Meteo 72h forecast (no API key needed)
│       └── advisory.js# AI-generated treatment + safe-to-act window
└── frontend/          # React + Vite SPA
    └── src/
        ├── App.jsx    # Main app (Home, Diagnose, Advisory, Weather, History)
        ├── WeatherTimeline.jsx  # 48h forecast + safe-to-act visualization
        ├── App.test.jsx  # Vitest unit tests
        └── App.css    # Full design system
```

**API Flow**: `Frontend → /api/diagnose → Vision API (Gemini) → Weather API (Open-Meteo) → Advisory API (Gemini) → JSON response`

**Security**: All Gemini API calls are server-side only. The frontend calls `/api/diagnose` via Vite's dev proxy — no API key ever reaches the browser.

---

## 🌦️ Climate Resilience Features

- **72-hour hyper-local weather forecast** via Open-Meteo (free, no key required)
- **Safe-to-Act Window Calculator** — identifies the best spray window using rain probability < 15%, wind < 10 km/h, daytime hours
- **Climate Reasoning Card** — explicitly shows humidity, rain probability, and wind speed that influenced the advisory timing
- **AI Weather Risk Assessment** — Gemini explains *why* the weather conditions are favorable or risky for the detected disease

---

## 🏆 Hackathon Evaluation Checklist

| Criterion | Implementation |
|---|---|
| **Code Quality** | Clean separation of concerns (vision / weather / advisory services), error handling, JSDoc comments |
| **Security** | API keys in backend `.env` only, never in frontend, git-ignored, proxy architecture |
| **Efficiency** | Open-Meteo weather API (no cost/quota), Gemini JSON mode for structured outputs, localStorage for scan history |
| **Testing** | Vitest unit tests (`npm test`) + manual test cases above |
| **Accessibility** | ARIA labels on all buttons, `role="dialog"` on modals, semantic HTML, keyboard navigation |
| **Problem Statement** | Auto crop detection + climate-aware advisory with explicit climate reasoning visible to end user |
