# PrepNexx Deployment & Operations Guide

## Production Requirements

### 1. HTTPS / TLS Configuration
WebRTC camera and microphone access (`navigator.mediaDevices.getUserMedia`) strictly requires an HTTPS origin in production (or `localhost` for development). Ensure your production domain is served behind TLS/SSL (e.g., via Cloudflare, Vercel, AWS CloudFront, or Nginx with Let's Encrypt).

### 2. Environment Variables Checklist
Configure production environment keys across your hosting services:

#### Frontend (e.g. Vercel, Netlify)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Production Clerk key.
- `CLERK_SECRET_KEY`: Production Clerk secret.
- `NEXT_PUBLIC_BACKEND_URL`: URL of the deployed Express backend (e.g. `https://api.prepnexx.com`).
- `NEXT_PUBLIC_SOCKET_URL`: URL of the WebSocket signaling server (e.g. `https://api.prepnexx.com`).

#### Backend (e.g. Render, Railway, AWS ECS, Fly.io)
- `PORT`: Usually assigned by cloud platform (default: `5000`).
- `MONGODB_URI`: Production MongoDB Atlas connection URI.
- `FRONTEND_URL`: Production frontend URL for CORS validation.
- `CLERK_SECRET_KEY`: Clerk backend secret.
- `GROQ_API_KEY`: Production Groq Cloud API key.
- `JDOODLE_CLIENT_ID` & `JDOODLE_CLIENT_SECRET`: JDoodle compiler credentials.
- `STUN_SERVERS`: Public or dedicated STUN server URLs.
- `TURN_SERVER_URL`, `TURN_SERVER_USERNAME`, `TURN_SERVER_CREDENTIAL`: CoTURN or Twilio Network Traversal credentials for restrictive NAT/firewall traversal.

### 3. Scaling Real-Time WebSockets
If scaling backend containers horizontally across multiple instances:
- Enable sticky sessions (session affinity) on your reverse proxy or load balancer.
- Mount the `@socket.io/redis-adapter` so matchmaking and signaling broadcasts span across multiple backend instances.

## Git-backed deployment configuration

Use a private GitHub repository under the confirmed owner. For Vercel Hobby, import a personal GitHub repository from the GitHub account linked to the Vercel project. Hobby is for eligible personal or non-commercial projects. Set the frontend root to `frontend`, choose Next.js, and use Node.js 22. Connect the production branch to `main`.

Render can import `render.yaml` from the same repository. It runs the `backend` directory as a free Node web service, listens on Render's assigned `PORT`, checks `/health`, and redeploys on commits. Enter secret values directly in provider settings. Keep the frontend origin exact, including HTTPS. Add Render's outbound CIDRs to the existing Atlas project's network access list. Do not create or replace the database. Backend startup in production skips development seeding.

Set both Vercel public service URLs to the Render HTTPS URL. Use matching Clerk keys in Vercel and Render. A public preview can use the existing Clerk development instance. A Clerk production instance requires a domain you control and DNS records. Migrating Clerk users requires verifying PrepNexx's stored Clerk ID associations before switching instances. Do not change existing MongoDB account references during deployment.

A deploy is ready for handoff after the Render health check, Clerk sign-in and sign-out, authenticated API and Socket.IO smoke tests, major modules, and desktop and mobile views are verified over HTTPS.
