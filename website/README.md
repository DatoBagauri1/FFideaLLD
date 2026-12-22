# MotionCare · Digital Workshop

Django 5.2, DRF, HTMX, Alpine.js and Chart.js. Georgian is the default language. The **KA | EN** switch in the header preserves the current page, query filters and language for the session.

## Local setup

Run every command here from the `website/` folder. Use Python 3.12 and an activated virtual environment. On Windows, the existing environment can also be used by replacing `python` with `.\.venv\Scripts\python.exe`.

```sh
python -m venv .venv
# PowerShell
.\.venv\Scripts\Activate.ps1
# On macOS or Linux instead use source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_motioncare
python manage.py runserver
```

Open [the dashboard](http://127.0.0.1:8000/dashboard/). SQLite needs no additional service. The seed command creates one sample business day with 103 visits, 25 bays and 40 mechanics. Rerunning it preserves existing orders. If reviewing the demo on a later day, select a reporting range that includes the seed date.

## Walkthrough

- Use the account menu to switch between customer, workshop and manager views. On loopback with debug demo mode enabled, anonymous visitors have a local manager preview.
- Open [booking](http://127.0.0.1:8000/book/) and select a future slot. From 13:00 to 18:30 the base service gets 10% off and free QC. A flash offer raises this to 15% for two hours. The ETA is a deterministic forecast using service duration, historical demand and overlapping visits.
- In [appointments](http://127.0.0.1:8000/appointments/?status=booked), check in a vehicle at a compatible bay. Open [the dispatcher](http://127.0.0.1:8000/workshop/) to advance work or share findings. For a populated example, open [the demo portal](http://127.0.0.1:8000/portal/) and bay 1 in separate tabs.
- Approve or defer each recommendation. Approved parts are reserved once and consumed on completion. After QC, mark the vehicle ready, simulate payment, submit feedback and scan the one-time pickup QR at reception. The demo scan link works without a phone.
- [Architecture and security](http://127.0.0.1:8000/architecture/) includes a printable outage sheet. The dashboard plots the case baseline and planning targets. KPI values use database records and small reference sparklines are illustrative.

## Translation and checks

- Edit `operations/translations.py`. English phrases are lookup keys. Use `{% t 'Dashboard' %}` for labels or `{{ value|tr:lang }}` for display values. Client labels are passed to JS as JSON. Built-in Django date and validation translations use the selected locale. No catalog compilation is required.
- `/set-language/ka/` and `/set-language/en/` store `request.session["lang"]` and return to the same site. Order IDs, status codes, submitted values and original customer or mechanic input stay intact.
- Run `python manage.py check`, `python manage.py makemigrations --check --dry-run` and `python manage.py test`. Tests use a separate database.

## Structure and deployment

- `motioncare/` contains settings, routing, ASGI/WSGI and the optional Celery app. `operations/` contains models, migrations, permissions, services, forms, views, metrics, background jobs, template helpers and management commands.
- `templates/` and `templates/parts/` hold complete pages and HTMX responses. `static/` holds styles, scripts and [sample artwork](ASSETS.md). Core JS and Georgian font fallback are local. The demo also loads Tailwind and Google Fonts via CDN.
- For real staff access, set `MOTIONCARE_DEMO=0`, run `python manage.py createsuperuser` and assign users to the `Managers` or `Mechanics` group via Django admin. Use `/login/`. Customer links are private bearer URLs.
- Outside development, set `DJANGO_DEBUG=0`, a strong `DJANGO_SECRET_KEY` and comma-separated `DJANGO_ALLOWED_HOSTS`. Serve over HTTPS, run `collectstatic`, and keep uploads private. For PostgreSQL, set `DATABASE_URL`, or `POSTGRES_DB` with `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT` and `PGSSLMODE`.
- Schedule `python manage.py maintain_motioncare` to process due reminders and purge 30-day media. For optional workers, install `celery[redis]`, set `CELERY_BROKER_URL`, and run Celery worker and beat with `-A motioncare.celery`. The local fallback uses synchronous image compression and simulated transport. Payments, SMS, warehouse and ERP delivery need real provider integrations before commercial use.

## Host on Vercel (free)

Vercel runs the site as a function without a permanent disk, so visits and uploads live in a free Neon PostgreSQL database. `vercel.json` sets the build, the Frankfurt region and a daily cleanup. `build.sh vercel` migrates, seeds and creates the first manager on each production deploy.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDatoBagauri1%2FFFideaLLD%2Ftree%2Fmain%2Fwebsite&project-name=motioncare&repository-name=motioncare&env=DJANGO_SECRET_KEY%2CDJANGO_SUPERUSER_USERNAME%2CDJANGO_SUPERUSER_PASSWORD%2CMOTIONCARE_SEED_DEMO%2CCRON_SECRET&envDefaults=%7B%22DJANGO_SUPERUSER_USERNAME%22%3A%22manager%22%2C%22MOTIONCARE_SEED_DEMO%22%3A%221%22%7D&envDescription=Use%20long%20random%20values%20for%20the%20secret%20key%2C%20the%20password%20and%20the%20cron%20secret.&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22neon%22%2C%22productSlug%22%3A%22neon%22%2C%22protocol%22%3A%22storage%22%7D%5D)

The button copies the `website/` folder to a new repository in your own GitHub account and asks for the database and the variables below. To deploy this repository itself, its **owner** imports it at [vercel.com/new](https://vercel.com/new), sets **Root Directory** to `website`, connects **Storage > Neon** (region Frankfurt) to the project and adds the variables. Vercel does not let collaborators import a repository from a personal account.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Set by the Neon connection |
| `DJANGO_SECRET_KEY` | A long random value |
| `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_PASSWORD` | The first manager's sign-in for `/login/` |
| `MOTIONCARE_SEED_DEMO` | `1` fills an empty database with the sample day. Use `0` for real use |
| `CRON_SECRET` | A random value of letters and numbers, at least 16 long. Without it the daily cleanup is refused |

`python -c "import secrets; print(secrets.token_urlsafe(50))"` prints a suitable random value.

- Variables take effect on the next deploy. If the first build stops with `Set DATABASE_URL` or `Set DJANGO_SECRET_KEY`, add the value and choose **Redeploy**.
- Uploads are limited to 4 MB because Vercel refuses larger requests. Bigger photos are shrunk in the browser first. Bigger videos need an HTTPS link.
- `/api/maintain/` runs once a day, the most the free plan allows. It purges 30-day media and processes due reminders.
- Pages stop refreshing while their tab is hidden, which saves free function and database time. The database sleeps after 5 idle minutes, so the first visit afterwards is slower.
- Preview deployments never migrate or seed. Give them their own database by turning on preview branches in the Neon connection.
- The free Hobby plan is for personal or non-commercial use. Accounts, sample data and custom domains otherwise work as described for Render below. The production domain is trusted automatically.

## Host on Render

[`render.yaml`](../render.yaml) at the top of the repository describes the web service, which runs from `website/`, and its PostgreSQL database. `build.sh` installs packages, collects static files, migrates, seeds and creates the first manager. All steps are safe to repeat on each deploy.

1. Push the project to GitHub. In Render, choose **New > Blueprint** and select the repository.
2. After the deploy, open the service's **Environment** page and copy the generated `DJANGO_SUPERUSER_PASSWORD`. Sign in at `/login/` as `manager`.
3. Add mechanic accounts in `/admin/` and assign them to the `Mechanics` group.

- The hosted site has no anonymous manager preview. Customers can book and track visits without an account.
- `MOTIONCARE_SEED_DEMO=1` seeds the sample day only when there is no workshop data. Existing records are never changed. Set it to `0` before the first deploy for real use. Sample visits belong to the day of the first deploy, so choose the 7 or 30 day range later.
- `DJANGO_SUPERUSER_USERNAME` and `DJANGO_SUPERUSER_PASSWORD` only create a missing user. Change an existing password in `/admin/`.
- The Render hostname is trusted automatically. For a custom domain, set `DJANGO_ALLOWED_HOSTS=example.com` and `DJANGO_CSRF_TRUSTED_ORIGINS=https://example.com`.
- Free plan limits: the service sleeps after 15 idle minutes, uploaded photos are lost on restart or redeploy, and the free database expires after 30 days. A paid service can keep uploads by setting `MEDIA_ROOT` to a persistent disk path.
- `Procfile` runs the same server on Heroku-style hosts. Set the `DJANGO_*` and `POSTGRES_*` variables there. For a local throwaway database, set `SQLITE_PATH` and `MEDIA_ROOT`.

## Record the Georgian demos

With the seeded development server running at `http://127.0.0.1:8000`, use a second terminal in the activated environment (Python 3.11+).

```sh
python -m pip install playwright imageio-ffmpeg
python -m playwright install chromium
python record_demos.py --combined
```

The script records fresh Georgian sessions at 1280 × 720 and writes the role videos and measured durations to [`assets/videos/`](../assets/videos). Omit `--combined` to skip the joined cut. FFmpeg from PATH or the optional `imageio-ffmpeg` package adds MP4 copies. Playwright alone records the separate WebMs.

Use a local demo database with an available express bay, the seeded sample inspection, brake pads in stock and the standard 10% discount. Each run creates a new demo visit. Reception checks it in and shares three findings. The customer and dispatcher videos follow the same job concurrently, including approval, deferral, QC, simulated payment and feedback. The manager records a simulated warehouse escalation. The app retains the completed visit, inventory change and event history. Successful runs replace the named recordings.

### One continuous walkthrough

`python record_full_workflow.py` records the whole story, from the welcome guide to the language switch, as `assets/videos/motioncare_full_workflow.webm` and `.mp4`, with step times in `chapters.txt`. It needs `playwright` and FFmpeg, but no running server: it starts its own copy with a throwaway database and deletes it afterwards. That copy uses a demo clock (booking at 08:45, arrival at 15:00) so the visit counts in the same day's KPIs. Add `--base-url http://127.0.0.1:8000` to record a running server on the real clock instead. This leaves one completed visit in its database.
