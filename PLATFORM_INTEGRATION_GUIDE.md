# Platform integration guide

## Working provider paths

| Provider | Connection and data | Verified status and restrictions |
| --- | --- | --- |
| Clerk | Frontend publishable key and server secret. Session identity and first-login primary profile data. | Live signing-key match and unauthorized rejection verified. Signed-in registration, refresh, login and logout passed in the browser. |
| MongoDB Atlas | Configured connection string. Indexed user lookup and persisted application records. | Live connection, readiness and read-only collection access verified. |
| Groq | Server API key. Interview generation and evaluation, plus shared AI calls. | Live synthetic text interview verified. Provider rate limits depend on the account. |
| JDoodle | Server client ID and secret. Execution of submitted code in the provider sandbox. | Live stdin tests passed in C, C++, Java, Python, and JavaScript. Credits and limits depend on the account. |
| Greenhouse | Configured public board tokens, no credentials for listing reads. Title, location, description, source, application URL, and published date when present. | Live public Stripe board read verified. Five-minute in-process cache. Missing salary, experience, and skills are unavailable. Partial board failures surface in the UI. No application submission. |

Greenhouse documentation describes the public GET endpoints and request limits. [Official Job Board API](https://docs.greenhouse.io/job-board.html)

## Developer profiles

| Platform | Intended connection and metrics | Status |
| --- | --- | --- |
| GitHub | Public repository and language metadata plus contributions where explicitly authorized. Minimal OAuth permissions or public profile link. | NOT IMPLEMENTED |
| Codeforces | Official API for profile, submissions, rating and contests. Unique accepts by contest and problem identity. | NOT IMPLEMENTED |
| LeetCode | Permitted profile links and manual import where reliable authorized data access is unavailable. | NOT IMPLEMENTED |
| CodeChef, HackerRank, GeeksforGeeks, HackerEarth, AtCoder | Platform-specific capability check. Public link or labeled manual import where official access is unavailable. | NOT IMPLEMENTED |
| LinkedIn | Authorized OAuth for approved fields, plus a public profile link and manually entered professional details. | NOT IMPLEMENTED |

No developer platform OAuth credentials, background sync, or imported statistics are in use. Credential requirements, published limits and API capabilities should be verified individually when a provider is implemented.

## Developer Hub continuation

The profile platform status table above is superseded by this update. GitHub sync reads public profile and repository metadata. Codeforces sync reads user, submission and rating data, and its contest feed powers the external calendar. These adapters use public reads without OAuth, manual refresh and a per-connection cooldown. Live provider rates and service limits may apply. All listed platforms support format-validated public handles and an optional self-reported solved metric. Scheduled sync remains open. [GitHub REST API](https://docs.github.com/en/rest/repos/repos) · [Codeforces API methods](https://codeforces.com/apiHelp/methods)
