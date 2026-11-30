# PrepNexx REST & WebSocket API Documentation

## Authentication
Protected routes require one of the following:
1. `Authorization: Bearer <clerk_session_jwt>`
2. In non-production environments: `x-mock-user-id: <user_id>`

---

## REST Endpoints

### 1. Authentication & Profile
- `POST /api/auth/sync`: Sync signed-in Clerk user details with MongoDB.
- `GET /api/auth/profile`: Retrieve active user profile and role.
- `PUT /api/auth/profile`: Update bio, skills, education, and social links.

### 2. Module 1: AI Resume Analyzer
- `POST /api/resume/analyze`: Upload and evaluate resume text against target role and optional job description.
- `GET /api/resume/history`: Fetch user's previous resume analyses.
- `GET /api/resume/:id`: Retrieve specific analysis by ID.

### 3. Module 2: AI Voice Interview
- `POST /api/voice-interview/start`: Initialize a voice interview session.
- `POST /api/voice-interview/answer`: Submit candidate's speech/text and generate AI follow-up question.
- `POST /api/voice-interview/complete`: Conclude interview and compute Bar-Raiser scorecard.

### 4. Module 3: Personalized Roadmap
- `POST /api/roadmap/generate`: Generate week-by-week AI curriculum for a target role.
- `GET /api/roadmap`: Retrieve user's roadmaps.
- `POST /api/roadmap/milestone/toggle`: Mark a milestone completed or pending.

### 5. Module 4: Job Application Tracker
- `GET /api/job-applications`: Fetch applications with optional search and status filter.
- `POST /api/job-applications`: Create a new tracked application.
- `PUT /api/job-applications/:id`: Update status, salary, or notes.
- `DELETE /api/job-applications/:id`: Remove tracked application.

### 6. Module 5: Aptitude Preparation
- `GET /api/aptitude/questions`: Retrieve practice questions by category and topic.

### 7. Module 6: Company-Specific Preparation
- `GET /api/company-prep`: List all company preparation tracks.
- `GET /api/company-prep/:name`: Retrieve hiring rounds and patterns for a company.

### 8. Module 7: AI Personal Mentor
- `GET /api/mentor/conversations`: List past conversation threads.
- `GET /api/mentor/conversations/:id`: Retrieve messages for a thread.
- `POST /api/mentor/message`: Send question and receive Groq-generated response.
- `DELETE /api/mentor/conversations/:id`: Delete thread.

### 9. Module 8: Coding Contests
- `GET /api/contests`: List upcoming and active contests.
- `POST /api/contests/:id/register`: Register user for a contest.

---

## WebSocket & WebRTC Events (Socket.IO)

- `join-matchmaking`: Queue user for peer matchmaking based on topic.
- `cancel-matchmaking`: Exit matchmaking queue.
- `peer-matched`: Broadcast to matched parties with `roomId`.
- `join-room`: Join direct private video room.
- `webrtc-offer`: Forward SDP offer to peer in room.
- `webrtc-answer`: Forward SDP answer to peer in room.
- `webrtc-ice-candidate`: Forward ICE candidate to peer in room.
- `code-change`: Broadcast collaborative code updates.
- `peer-chat-message`: Broadcast text messages in the call.
- `media-state-change`: Inform peer of mute or camera toggle states.
