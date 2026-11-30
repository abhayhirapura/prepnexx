# PrepNexx Architecture & Design Specification

## System Overview
PrepNexx is an enterprise-grade AI-powered career development, interview preparation, and peer collaboration platform. The platform combines asynchronous AI evaluation pipelines with synchronous real-time WebRTC communication and Monaco-powered code execution.

```
                      +-----------------------------+
                      |       Next.js Client        |
                      |   (App Router + Tailwind)   |
                      +--------------+--------------+
                                     |
                     HTTPS / REST    |    WebSockets (Socket.IO)
                                     v
                      +-----------------------------+
                      |     Express.js Backend      |
                      |  (Auth, API, WebRTC Signal) |
                      +--------------+--------------+
                                     |
               +---------------------+---------------------+
               |                     |                     |
               v                     v                     v
        +--------------+      +--------------+      +--------------+
        |   MongoDB    |      |   Groq AI    |      |   JDoodle    |
        |    Atlas     |      |  LLM Engine  |      | Compiler API |
        +--------------+      +--------------+      +--------------+
```

## Key Layers

### 1. Presentation Tier (Frontend)
- **Framework**: Next.js (React 18+, App Router).
- **Authentication**: Clerk React components (`<SignIn />`, `<SignUp />`) and Client Context Provider.
- **Styling**: Tailwind CSS with custom brand theme tokens and dark mode support.
- **Real-Time Communication**: Socket.IO client + browser-native WebRTC `RTCPeerConnection` and `getUserMedia`.
- **Speech Technologies**: Web Speech API (`SpeechRecognition` & `SpeechSynthesis`).

### 2. Application & API Tier (Backend)
- **Runtime**: Node.js & Express.
- **Middleware**: Helmet, CORS, Cookie-Parser, Morgan, Rate Limiting.
- **Authentication Guard**: Clerk Node SDK JWT verification (`verifyToken`) with fallback development identity mock.
- **Real-Time Signaling**: Socket.IO server mounted on native HTTP server instance handling peer matchmaking, room creation, WebRTC SDP offer/answer exchange, and ICE candidates.
- **AI Integration**: Groq Cloud AI LLM orchestration with structured schema generation for ATS scoring, interview evaluations, and roadmaps.

### 3. Data Tier (Persistence)
- **Database**: MongoDB Atlas via Mongoose ODM.
- **Core Entities**:
  - `User`: Accounts, Clerk IDs, roles (`student`, `admin`), profile metrics.
  - `ResumeAnalysis`: ATS score heuristic, keyword matches, and structural checklist.
  - `VoiceInterview`: Transcripts, Bar-Raiser performance evaluation, and scores.
  - `LearningRoadmap`: Custom role milestones, tasks, and progress tracking.
  - `JobApplication`: Pipeline statuses, recruiter notes, and interview dates.
  - `AptitudeQuestion`: Topic-wise MCQs, options, and explanations.
  - `CompanyPreparation`: Hiring round guides, company profiles, and common coding patterns.
  - `MentorConversation`: Chat histories and coding doubt resolution logs.
  - `Contest`: Coding challenges, leaderboards, and scoring.
  - `PeerSession`: WebRTC rooms, shared collaborative code, and in-call messages.
