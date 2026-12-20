# Daybook · A day on the Agusan

IT 110 · Web Systems and Technologies · Butuan City, Philippines

A public illustrated journey through nine forecasts, paired with a private journal. The three chapters follow local time from the first boat to the last crossing. Select a chapter, compare temperature and rain probability, then sign in to write about an hour.

The story also shows a separate "Conditions now" panel with temperature, humidity, precipitation and wind from Open-Meteo's current model data. Select Butuan, Manila, Cebu, Davao or Surigao in the city selector. Both current conditions and all nine hourly forecasts follow that selection, with city-specific caches and journal snapshots. Each forecast card compares its temperature with the current reading; past hours are labeled earlier forecasts and demo values are excluded from comparisons. The panel checks every minute while visible, offers a Refresh button, and uses a separate five-minute cache for each city. Times are in Manila time. These are model estimates, not station measurements. When offline or unavailable, the panel says so; it never substitutes demo values for current conditions.

Weather requests verify HTTPS using resources/certs/cacert.pem, downloaded from https://curl.se/ca/cacert.pem (Mozilla CA bundle). Keep this bundle updated from that official source. Set WEATHER_CA_BUNDLE to a trusted local bundle path if your environment requires a different certificate authority bundle.

![Desktop demo](docs/desktop.png)

## 1. Core setup on Windows

Use PHP 8.4 CLI, Composer 2, Node.js 22.12+ or 24 with npm, Git and PostgreSQL 17. These instructions assume PowerShell in the folder containing artisan. The first install needs internet. Check php --ini if PHP uses a different configuration from your web server. Enable pdo_pgsql, curl, mbstring, openssl, fileinfo and XML/DOM. Install zip support or an unzip utility.

The ZIP has a ready source folder and a Git bundle of the same source history. Either open Daybook directly or run the following from its parent to work with the existing main branch and commit history.

    git clone Daybook.bundle Daybook-team
    cd Daybook-team
    git log --oneline

In pgAdmin, connect to the local server and open Query Tool on postgres. Execute the two statements separately with auto-commit on. Use new empty databases.

    CREATE DATABASE daybook;
    CREATE DATABASE daybook_test;

In PowerShell run these once for a new installation. Keep an existing .env if already configured.

    php -v
    node -v
    composer install
    Copy-Item .env.example .env
    php artisan key:generate

On macOS/Linux use cp .env.example .env. Edit .env in VS Code. Replace the password with the local PostgreSQL password and use the actual port and role from pgAdmin. No API token is required. Never commit .env or share the app key.

    APP_URL=http://127.0.0.1:8000
    DB_CONNECTION=pgsql
    DB_HOST=127.0.0.1
    DB_PORT=5432
    DB_DATABASE=daybook
    DB_USERNAME=postgres
    DB_PASSWORD="your local password"
    SESSION_DRIVER=database
    CACHE_STORE=database
    FORECAST_OFFLINE=false
    FORECAST_BASELINE=false

Finish setup and leave the server terminal open.

    php artisan config:clear
    php artisan migrate --seed
    npm ci
    npm run build
    php artisan serve

Open http://127.0.0.1:8000 and select Join free. Use a unique test email and a password of at least eight characters. No preconfigured user or shared password is included. The seed only writes demo weather. For development, keep Laravel running and start npm run dev in a second terminal. For presentation, stop Vite and run npm run build again.

## 2. Architecture and verification

| Path | Responsibility |
|---|---|
| routes/web.php, bootstrap/app.php | Guest, public and authenticated routes and the Inertia web middleware |
| app/Http/Middleware/HandleInertiaRequests.php | Minimal user props and one-time notices |
| app/Http/Controllers | Session lifecycle, story and journal operations |
| app/Http/Requests, app/Policies | Input validation and owner checks |
| app/Services/Forecast.php, config/forecast.php | Open-Meteo requests, data checks, timeouts and fallback |
| database/migrations, database/seeders, app/Models | PostgreSQL constraints, seeded sample day and Eloquent relationships |
| resources/js/app.tsx, types.ts, Pages, Components | Lazy page imports, contracts, layouts, chapter controls, SVG and Radix dialogs |
| resources/css/app.css, vite.config.js | Tailwind and responsive styles |
| tests/Feature, tests/Unit | PostgreSQL feature tests and demo integrity checks |
| docs/report.html, docs/DEMO.md | Editable report with test matrix, timings and attribution, plus rehearsal guide |

**API blueprint.** [Open-Meteo Forecast API](https://open-meteo.com/en/docs) supplies hourly temperature_2m and precipitation_probability for 8.95°N, 125.54°E in Asia/Manila time. The app selects 06/08/10, 12/14/16 and 18/20/22. The first two chapters compare their endpoints. The last compares 22:00 with 06:00. This gives the data a clear beginning and ending. Visuals establish the time of day. The numbers are forecasts, not measurements. Live data adapted from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The free endpoint is for noncommercial use. See [terms](https://open-meteo.com/en/terms).

**Resilience.** A city/date cache stores the nine validated hours for 1,800 seconds to share repeated reads while allowing intraday revisions. A separate backup expires after 24 hours and is addressed by Manila date. A connection error, non-success response or invalid series opens a 60-second pause. Earlier forecast means a same-day backup. Demo data means illustrative seed values or the built-in copy. Connection and total HTTP limits are 6 and 9 seconds. A cold miss can still be slow. Missing or incomplete hours reject the whole series to avoid mixing actual forecasts with samples.

**CRUD.** GET / is public. GET/POST /register and /login are for guests. POST /logout and GET/POST /journal, PATCH or PUT /journal/{entry} and DELETE /journal/{entry} require login. The list reads six entries per page. Create and update use dialogs. A unique owner/hour pair prevents duplicates. Only the note is editable. Sample keys repeat across demo days, while real keys include date and time. A changed source can cause a save to fail if the selected hour is no longer present. Revisit the story before retrying. Saved entries remain usable when archived.

**Session flow.** The web guard signs in a user whose password is hashed by the model. Laravel regenerates the session ID, sends a session cookie and stores session state in PostgreSQL. Inertia submits same-origin requests with Laravel CSRF protection. Logout invalidates the session and rotates the CSRF token. The local settings are for a classroom demo. Public deployment would also need HTTPS, secure cookies and debug disabled.

**Testing.** Ensure daybook_test is disposable and separate from daybook. The suite rebuilds its tables. Verify phpunit.xml points to daybook_test, clear cached config and unset any shell-level DB_URL or DB_DATABASE overrides before running.

    php artisan config:clear
    php artisan test
    npm run build

To repeat the performance experiment, keep offline mode false. Set FORECAST_BASELINE=true to bypass normal cache reads. Clear configuration, restart the server, load once and record three document reloads that say Forecast. Repeat with false, keeping the first cold visit separate. In the browser console after each load, use performance.getEntriesByType('navigation')[0].loadEventEnd for milliseconds from navigation start. Hold device, server, build and browser settings constant. Avoid unnecessary API traffic. Keep baseline false after testing.

## 3. Presentation and submission

To force an entirely local demo set FORECAST_OFFLINE=true, run php artisan config:clear, restart the PHP server and check the Demo data label. Keep PostgreSQL and Laravel running. Local assets work without external fonts, CDNs or remote images. To restore forecasts switch the flag back to false and repeat. If the page tries to reach port 5173 after a crash, stop Vite, remove stale public/hot and rebuild. For a 419 response reopen the same host and sign in again. For a missing database driver, check php -m for pdo_pgsql.

Open docs/report.html in a browser. Edit the bracketed fields in VS Code, keep the two PNG files alongside it, and print on A4 with background graphics enabled and browser headers disabled. Record the team’s actual contributions, repository URL and any additional tools or code. Use the required [Last_Names-Section]_FinalProject.pdf filename and the provided Google Form. Maximum four members. Follow docs/DEMO.md for the ten-minute limit and five-minute Q&A.

The local bundle records AI-assisted scaffold milestones. Members should make their own genuine changes and commits. To publish to a new empty group repository from the bundle clone, rename the local bundle remote, add the real URL, and push main at least one day before presentation.

    git remote rename origin scaffold
    git remote add origin YOUR_GROUP_REPOSITORY_URL
    git push -u origin main


## Group Members and Work Distribution

| Member | Role | Responsibilities |
|---|---|---|
| Cobie Brian O. Babor | Responsibility Project Lead / QA Lead , Documentation & Styling Lead | Coordination, functionality testing and quality assurance, Project report, UI design and responsiveness |
| Franz Jed Abejay | Frontend Technical Lead | React, Inertia.js, TypeScript and interactivity |
| Jay Christian Ramos | Backend Technical Lead | Laravel, PostgreSQL, API integration and authentication |
