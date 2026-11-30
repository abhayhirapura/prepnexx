# Developer Hub architecture

The Developer Hub stores a private-by-default profile per MongoDB user. Clerk guards the owner routes. The public project page retrieves an explicit projection by slug and requires an opt-in publish flag. Links and metrics have separate visibility controls. Public reads use no-store so that unpublishing takes effect on subsequent requests.

GitHub and Codeforces use public API adapters. Each adapter uses a fixed provider host and validated handles. A successful manual sync updates the snapshot and timestamp. Failed syncs preserve the previous snapshot. An atomic five-minute per-connection cooldown limits repeat attempts. Codeforces unique accepts are deduplicated within the latest 500 submissions. GitHub stars and language counts are labeled as sampled. Neither sample is presented as an all-time cross-platform total.

LeetCode, CodeChef, HackerRank, GeeksforGeeks, HackerEarth, AtCoder, and LinkedIn support profile links and optional self-reported solved counts. The links are format-validated. Ownership and statistics are unverified in manual mode.

DSA Sheets are owner-scoped documents. Sheet progress, notes, deadlines and URLs are private. The external contest page uses Codeforces with a five-minute cache and retains the previous feed after temporary failures. Internal PrepNexx contests remain on a separate route.

AI practice plans send a limited metrics projection to Groq after explicit user consent. Profile handles, account information and portfolio text are excluded. AI output is shown as a practice plan in the hub.

## Open scope

OAuth, scheduled sync jobs, sync history, incremental provider cursors, provider ownership verification, advanced portfolio sections and themes, DSA templates, additional contest feeds, contest reminders, and use of Developer Hub metrics inside the existing Mentor, Job Finder, and Roadmap modules are **NOT IMPLEMENTED**. The implemented areas are **PARTIALLY IMPLEMENTED** relative to the full brief.
