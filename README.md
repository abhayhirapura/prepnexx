[Live demo](https://prepnexx.vercel.app/)

To work locally, clone `https://github.com/abhayhirapura/prepnexx.git`, enter the `prepnexx` directory, and run the backend and frontend steps below in separate terminals. Use Node.js and npm and configure the service credentials from the example environment files.

# PrepNexx — AI-Powered Career Development & Placement Ecosystem

PrepNexx is an all-in-one AI career accelerator and interview preparation platform built with Next.js, Express, MongoDB Atlas, Clerk Authentication, Groq AI, and WebRTC.

---

## Features & Modules

1. **AI Resume Analyzer**: Server-side text parsing, ATS compatibility scoring, skills gap identification, and Groq-powered bullet improvements.
2. **AI Voice & Video Mock Interview**: Real-time microphone and camera interaction, Web Speech API speech-to-text, text-to-speech questions, and Bar-Raiser performance scorecards.
3. **Personalized AI Learning Roadmap**: Week-by-week dynamic milestones, recommended documentation, and task completion metrics.
4. **Job Application Tracker**: Recruitment status pipeline, interview date reminders, salary details, and notes.
5. **Aptitude & Logical Reasoning Preparation**: Topic-wise practice for Quantitative, Logical, Verbal, and Data Interpretation rounds with step-by-step explanations.
6. **Company-Specific Placement Track**: In-depth recruitment rounds, interview patterns, and prep checklists for Google, Amazon, Microsoft, TCS, and more.
7. **AI Personal Mentor (NexxMentor)**: 24/7 technical doubt solver, DSA tutor, and code architecture advisor.
8. **Coding Contests & Arena**: Timed challenges, difficulty-based points, and competitive coding arenas.
9. **AI Resume Builder**: ATS-friendly templates, live side-by-side preview, and PDF export.
10. **Developer Analytics & Progress Tracker**: Coding streak tracking, problem difficulty breakdown, and activity metrics.
11. **Peer Connect (Real-Time Peer Interview)**: 1-on-1 human video calling via WebRTC, camera/mic toggles, synchronized code editor, and live chat.

---

## Local Development Setup

### 1. Backend
```bash
cd backend
npm install
test -e .env || cp .env.example .env
# Fill in your MONGODB_URI and API keys in .env
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
test -e .env.local || cp .env.example .env.local
# Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and NEXT_PUBLIC_BACKEND_URL in .env.local
npm run dev
```

Visit `http://localhost:3000` in your browser.


## Regression status and verification

See the [environment setup](ENVIRONMENT_SETUP.md), [regression report](REGRESSION_FIX_REPORT.md), [test results](TESTING_REPORT.md), and [provider guide](PLATFORM_INTEGRATION_GUIDE.md). The feature overview describes the existing modules. Refer to the regression report for current verification and completeness.

Run the focused regression tests from the workspace root.

```bash
node --test frontend/test/api.test.mjs backend/test/auth-regression.test.js
```

The [Developer Hub architecture](DEVELOPER_HUB_ARCHITECTURE.md) covers portfolio privacy, provider snapshots, DSA Sheets, and external contests. Developer Hub, DSA Sheets, and Contest Calendar are available in the signed-in sidebar.
