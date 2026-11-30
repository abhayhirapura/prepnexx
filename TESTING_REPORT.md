# PrepNexx testing report

## Automated regression tests

- Three frontend client tests passed for bounded Clerk refresh, rejection of cross-origin targets, and multipart request handling.
- Two Express integration tests passed. Nine protected routes ignored mock identity and role headers, and the health endpoint reported a disconnected database with boolean configuration flags.
- Backend JavaScript syntax checks and the Next.js production build passed during the regression pass.

## Signed-in API checks with Clerk development sessions

Two synthetic accounts received actual Clerk-issued session tokens via the development instance's supported testing flow.

- Concurrent profile sync calls returned the same MongoDB user and ignored a supplied identity. A student received HTTP 403 from the role assignment route.
- A new account's dashboard returned HTTP 200 with real zero-valued coding and aptitude metrics.
- Aptitude, company preparation, Greenhouse job discovery, resume listing, roadmap listing, Mentor conversations, Learning Hub topics, Developer Progress, and internal contests returned HTTP 200.
- Repeating the same aptitude answer attempt returned the original result.
- The test user created, updated, and deleted a temporary application. The second account received HTTP 404 when it tried to update that application.
- A protected Python execution returned the expected output. Socket.IO accepted a real token and rejected an unsigned handshake.
- Groq generated an interview, accepted two answers and persisted the completed feedback. The other account received HTTP 404 for that session. The active response withheld answer keys.
- The script revoked both test sessions afterward.

## Browser checks

The Next.js production server used port 3001 and the patched Express instance used port 5002. The browser verified the signed-out landing page, registration link and dashboard sign-in redirect. A synthetic Clerk test user registered with a provider test verification code, was redirected to the dashboard, stayed signed in across refresh, signed out and signed in again.

The signed-in homepage displayed Go to Dashboard, Continue Preparation, and My Profile. The browser loaded aptitude, the question bank, company tracks, and real Greenhouse results. A Stripe listing saved from Job Finder appeared in Job Tracker with the Saved status. The internal contest page correctly used an empty state.

A Valid Parentheses Java submission passed 4 of 4 test cases. After signing in again, the dashboard showed one attempted problem and 100% acceptance. The browser started a Groq mock interview and advanced after an answer. The voice interview produced a contextual follow-up and feedback from typed synthetic transcript input. The browser also generated a learning topic and roadmap, displayed a live AI Mentor response and saved a synthetic resume draft.

## Direct provider and data checks

- Clerk's frontend instance public signing keys shared a key with the backend secret's authenticated signing-key set.
- Atlas readiness returned HTTP 200 and the configured browser origin passed a CORS preflight. A standalone read of the dashboard controller against a fresh ObjectId also returned the expected empty state.
- Before aptitude expansion, Atlas contained 9 aptitude records, 12 core questions, 4 company tracks, 2 coding problems, 7 test cases, and no stored jobs or contests. Seeding added 28 original aptitude questions. Running the seed again kept the count at 37.
- Groq's model listing showed that the configured model was unavailable. Actual question and report generation succeeded after falling back to the current supported default.
- Direct JDoodle stdin checks passed for C, C++, Java, Python and JavaScript. Two Valid Parentheses inputs returned different correct answers. Compilation and runtime errors were reported separately.
- An actual Greenhouse listing fetch succeeded. The browser test used the public Stripe board.
- These tests created synthetic users and activity in the configured development Clerk instance and Atlas database. Existing user records were preserved.

## Open verification

Browser microphone and camera permissions, two-peer media and screen sharing, PDF export, full resume editing and analysis, detailed roadmap progress, bookmarks, notification and settings flows, and expanded test coverage remain open. On-disconnect WebRTC behavior and production TURN configuration remain unverified. No production deploy was attempted.

## Dependency audit

The backend npm audit initially reported 11 production findings, including two critical findings in the Mongoose and proxy-addr dependency paths. Targeted compatible lockfile updates eliminated both critical findings. The final backend audit reports six findings, four high and two moderate. The frontend audit reports seven findings, four high and three moderate. Framework and Clerk major versions were preserved. The reported Clerk SDK and Zod remediation paths require compatibility work, and the frontend advisories remain open. The five regression tests passed again after updating the backend lockfile.

## Developer Hub continuation

A synthetic Clerk development session and the configured Atlas database verified signed-out rejection, private profile rejection, publication, platform-only visibility, optional metrics visibility, unpublishing, and preservation of an explicitly reported zero. GitHub public sync returned real repository statistics. Codeforces contest listing returned 34 records from the official feed. The same test created a DSA sheet, inserted an HTTPS problem, rejected a duplicate, saved solved and revision flags, and removed the test item. The test profile was returned to private visibility and the session was revoked.

A second Clerk session for the synthetic fixture verified the updated Job Tracker API can save interview dates and notes with the Technical Interview status. Consent rejection returned HTTP 400. A consented Groq practice plan and a Codeforces profile sync both returned HTTP 200 and included the expected response data. The temporary tracker entry was deleted and the session was revoked.

The production Next.js build succeeded after fixing the interrupted tracker form's missing JSX brace. The build includes the Developer Hub, private DSA Sheets, external contest calendar, and dynamic public profile route.

## Coding profiles, contests, and security follow-up

Developer Progress retains PrepNexx activity and opens connected profiles from a second view. Coding Contests opens discovery and retains the internal view. The existing standalone routes remain available for older links.

### Live checks

The existing synthetic Clerk account and live Atlas verified GitHub manual refresh, the scheduled cooldown, rejection of an immediate second manual refresh, a real Codeforces listing, and bookmark persistence across requests. The test removed only its own bookmark. The internal contest list responded successfully. Invalid interview IDs and invalid compiler input returned HTTP 400. JDoodle returned its usage-limit HTTP 429 on the valid practice run, with a readable retry message. A successful compiler run could not be repeated on this pass.

CLIST requires an optional server-side `CLIST_USERNAME` and `CLIST_API_KEY`. The authenticated multi-platform feed was not live-tested. Unit tests covered feed validation, plain-text searches, pagination, profile URL validation, and invalid execution input.

### Source changes

- Profiles and sync: `frontend/src/app/developer-tracker/page.js`, `frontend/src/app/developer-hub/page.js`, `backend/src/routes/developerHubRoutes.js`, `backend/src/models/DeveloperProfile.js`, `backend/src/services/developerProviders.js`, `backend/src/services/developerSync.js`, and `backend/src/server.js`.
- Contests: `frontend/src/app/contests/page.js`, `frontend/src/app/contest-calendar/page.js`, `frontend/src/components/layout/Sidebar.jsx`, `backend/src/services/externalContestService.js`, `backend/src/routes/contestRoutes.js`, `backend/src/controllers/contestController.js`, `backend/src/models/Contest.js`, and `backend/src/models/User.js`.
- Security and verification: root `.gitignore`, `backend/.env.example`, `backend/src/app.js`, resume, question, problem, interview, roadmap, voice interview, and Mentor controllers, JDoodle and Groq services, the Resume Analyzer file picker, dependency lockfiles, ESLint configuration, and focused tests.

### Remaining verification

The daily scheduler's timed execution after a full interval, the CLIST-backed platform entries, the full authenticated browser matrix, deployment and database infrastructure settings remain unverified. GitHub contribution calendars and automatic statistics from platforms other than GitHub and Codeforces remain unavailable. Difficulty counts use validated self-reported data. Codeforces streaks, charts and solved counts describe its bounded submission sample. The current internal contest implementation has listing, problem links, and registration. It has no contest-specific timer, scoring pipeline or leaderboard endpoint to verify.

The final authenticated read sweep returned HTTP 200 from all 18 checked routes, including profile, dashboard, interview history, code and question banks, aptitude, company prep, resume builder and analyzer history, roadmap, learning, jobs, tracker, mentor, analytics, contests, profile tracking, and DSA Sheets. The student role-change request returned 403, and an unapproved preflight origin received no matching CORS authorization.

The Next.js production build passed. ESLint passed with two existing image-performance warnings. Backend syntax checks passed. Nine tests passed together, followed by two focused additions that passed with the rest of the hardening test file. After compatible updates the production npm audit reported three frontend advisories and four backend advisories, with zero critical findings. The remaining dependency paths involve Next.js/PostCSS, Zod, and the legacy Clerk SDK; those changes need separate compatibility verification.
