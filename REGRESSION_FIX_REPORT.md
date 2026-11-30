# PrepNexx regression fix report

## Authentication

The dashboard, mock interview, aptitude, company preparation, Job Tracker, and several secondary screens still sent mock identity headers after the migration. CodeRoom sent a Clerk token to a verifier called without Clerk's required options. Profile sync accepted unauthenticated writes. `frontend/src/utils/api.js`, `frontend/src/context/AuthContext.js`, `backend/src/middlewares/authMiddleware.js`, and the profile routes now use a shared bearer flow with one bounded refresh, server-derived identity, and MongoDB ownership. Live route rejection, Clerk signing-key checks, positive signed-in API requests, browser sign-in, registration, refresh and sign-out all passed. See [Authentication verification](AUTHENTICATION_FIX_REPORT.md).

## Dashboard

The request was hard-coded to localhost and carried no Clerk token. The dashboard now uses the configured API origin, preserves backend failures as errors, and retries on demand. The dashboard controller derives distinct attempts, acceptance rate, coding streak, topic performance and weekly activity from submissions. It reports job, aptitude, roadmap, resume and contest widgets independently. A read-only call against Atlas using an unassigned ObjectId verified the zero state. The browser showed zero state on registration and updated coding metrics after a real submission and a new login. The additional requested analytics and per-widget loading controls are **PARTIALLY IMPLEMENTED**.

## CodeRoom

Run and Submit now share the same bearer client as AI assists. JDoodle transport and account errors are surfaced as service errors. The judge passes stored input into the known solution wrappers, distinguishes execution failures, withholds hidden cases and fails closed when there are no tests. The library and problem page report request errors. All five languages passed live stdin smoke checks. A Java Valid Parentheses solution returned different expected values for two inputs. Direct compiler checks passed for compilation and runtime errors. A signed-in Java submission passed 4 of 4 tests. The workspace now uses the available horizontal space, with focus controls, test input shortcuts, and submission history. Editorials, complete filter and bookmark coverage, and the 200-problem target are **PARTIALLY IMPLEMENTED**.

## AI interviews

The configured Groq model was absent from the provider's accessible model list. Multiple modules also imported a missing Groq helper export. The shared service retries a provider-rejected legacy model with an available default and surfaces provider errors. The text interview checks ownership on read, answer and completion. Real sessions no longer fall through to simulated browser results, and subjective report generation fails when required scores are missing. The voice controller returns provider-generated follow-ups and transcript feedback. Live Groq question generation and report creation passed at the service layer. Signed-in text interview persistence passed. Browser transcript-based voice feedback passed with typed input. Microphone, camera, and the expanded interview configuration and types remain **PARTIALLY IMPLEMENTED**.

## Aptitude, question bank and company placement

Protected fetches now carry bearer tokens. Aptitude scores are recorded on the server with a user-scoped retry key, and practice answers are withheld until submission. Question bank and company practice distinguish failures from empty results. Existing question and company records were preserved. Atlas contained 9 aptitude records, 12 question-bank entries, and 4 company tracks at inspection time. A repeatable seed added 28 original aptitude questions. Topic and difficulty filters, recent attempts and weak-topic reporting use real records. Substantial core CS expansion, source verification, bookmarks, timed assessments and company preparation progress are **PARTIALLY IMPLEMENTED**.

## Job Finder and Job Tracker

Search previously inserted sample jobs on empty results. The lookup now omits known sample URLs, supports configured public Greenhouse boards, and exposes unavailable boards as an error. A direct live Stripe board fetch returned listings. Job matching surfaces provider failures instead of inventing a score. Save to Tracker uses the protected job-application API, whose updates only accept editable fields. Signed-in CRUD passed via HTTP. A browser save of a live listing appeared under Saved in Tracker. Stripe is the default public board when no list is configured. The tracker form supports editing and interview dates, notes, and status filtering. Additional providers, CSV, reminders and complete filtering are **PARTIALLY IMPLEMENTED**.

## Homepage and other modules

The homepage reads Clerk session state for its primary actions and labels example analytics. Internal contests render an empty state when Atlas has no records. Peer signaling requires a Clerk token and server-authorized room membership. Live Mentor, Learning Hub topic generation, roadmap generation, resume draft saving, and voice transcript feedback passed in the browser. Resume Analyzer completion, PDF export, media, privileged admin workflows, notifications, and account settings coverage remain open. See [Testing results](TESTING_REPORT.md).

## Phase gate

The continuation addressed the interrupted Job Tracker build and added the Developer Hub, manual platform refresh, opt-in public portfolios, custom DSA sheets, and a Codeforces contest calendar. These are **PARTIALLY IMPLEMENTED** against the full brief. The earlier regression pass verified the main authenticated workflows. The media, provider, content and feature gaps documented above remain open.
