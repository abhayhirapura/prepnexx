# Environment setup

Create `backend/.env` and `frontend/.env.local` from their examples only when the files do not already exist.

| Process | Required configuration |
| --- | --- |
| Express | `PORT`, `FRONTEND_URL`, `MONGO_URI` or `MONGODB_URI`, `CLERK_SECRET_KEY` |
| Next.js | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_SOCKET_URL` |
| Groq | `GROQ_API_KEY`, optionally `GROQ_MODEL` |
| JDoodle | `JDOODLE_CLIENT_ID`, `JDOODLE_CLIENT_SECRET`, optionally `JDOODLE_API_URL` |
| Job Finder | `GREENHOUSE_JOB_BOARDS` as comma-separated `board-token:Company Name` entries |

The frontend public key and the backend secret must come from the same Clerk instance. Use the same browser origin for Express CORS and Clerk authorized parties through `FRONTEND_URL`. The default frontend and backend ports are 3000 and 5000. If that backend port is occupied, choose a free port and point both Next.js public backend URL variables at it. Rebuild Next.js after changing public environment variables for production.

MongoDB Atlas requires network access to resolve the SRV record and a permitted client IP. The Express `/health` endpoint returns the database connection state and boolean provider configuration indicators. It does not probe the external providers.

The default Groq model is `openai/gpt-oss-20b`. A configured retired or unknown model triggers one fallback to this default when Groq identifies a model error.

Peer Connect requires a secure browser context and microphone/camera consent for video calls. The current client has public STUN configuration. Networks that need relay require a TURN deployment and wiring short-lived TURN credentials into the WebRTC client. The existing example TURN variables alone do not enable that capability.

When `GREENHOUSE_JOB_BOARDS` is unset, Job Finder uses Stripe’s public board. Set an empty value to disable the default or provide the desired board list.

Optional contest discovery configuration uses `CLIST_USERNAME` plus `CLIST_API_KEY` in the backend environment. Codeforces runs independently of CLIST. The scheduler refreshes only supported profiles whose owners opt in and processes a limited batch every five minutes. Each eligible profile is attempted at most once per day by the scheduler.
