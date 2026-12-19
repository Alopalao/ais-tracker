# AIS Tracker — test build

A barebones build of the AIS check-in app from the build spec. It tests:

- **Emails** through Resend: a welcome/confirm email on registration, and 6-digit sign-in codes.
- **First tap**: a new phone scans a QR code, fills in the short form, and is checked in right away.
- **Second event**: the same phone scans another event's QR code and is checked in with no form (a server-set HttpOnly cookie that lasts 400 days).
- **Admin**: `aortegay@fiu.edu` signs in at `/admin` with an emailed code and sees events, attendees, live counts, breakdowns and the QR codes.

QR codes stand in for the NFC tags. Both point at the same kind of link: `https://<site>/e/<event-slug>`.

## Stack

| Part | Tool | Notes |
|---|---|---|
| Website | Next.js 16 on **Vercel** | GitHub holds the code; Vercel runs it and redeploys on every push |
| Database | **Supabase** (Postgres) | Row Level Security on, no policies: only the server key can read data |
| Email | **Club Gmail** (or **Resend**) | Gmail is used when `GMAIL_USER` + `GMAIL_APP_PASSWORD` are set; otherwise Resend; with neither, emails print in the terminal (local dev) |

Sign-in uses this app's own sessions table and email codes instead of Supabase Auth, so every email goes through Resend. Supabase's built-in email is limited to 2 messages an hour.

## Pages

| Path | Who | What |
|---|---|---|
| `/e/first-timer-test` | Member | Test event 1 (the QR code for first-timers) |
| `/e/regular-test` | Member | Test event 2 (the QR code for returning members) |
| `/me` | Member | Profile and check-in history, or sign in with a code on a new phone |
| `/admin` | Officer | Events with live counts |
| `/admin/events/<id>` | Officer | Attendees, first-timers vs returning, by major/year/gender, QR code |
| `/admin/students` | Officer | All students, searchable, sorted by attendance |
| `/admin/qr` | Officer | Both QR codes on one page, to show or print |

## Set up (about 20 minutes)

### 1. Supabase

1. Create a project at supabase.com, using the club Gmail.
2. **SQL Editor** → paste and run `supabase/schema.sql`, then `supabase/seed.sql`.
   The seed adds the admin `aortegay@fiu.edu` and two test events, open from now for 30 days. Re-run `seed.sql` to reopen them later.
3. **Project Settings → API**: copy the **Project URL** and the **service_role** secret key.

### 2. Email: club Gmail (recommended)

1. Sign in to the club Gmail → myaccount.google.com → **Security** → turn on **2-Step Verification**.
2. Same page → **App passwords** (or go to myaccount.google.com/apppasswords) → name it "AIS Tracker" → **Create**. Copy the 16-letter password.
3. Set `GMAIL_USER` (the club Gmail address) and `GMAIL_APP_PASSWORD` (that password) locally and in Vercel.

This delivers to any address, about 500 emails a day. Skip the Resend step below unless the club gets its own domain.

### 2b. Email: Resend (optional, needs a domain)

1. Create an account at resend.com → **API Keys** → create a key.
2. **Important:** until you verify a domain, Resend sends only from `onboarding@resend.dev` and **only to the email address that owns the Resend account**. For this test, the easiest route is to sign up for Resend with `aortegay@fiu.edu` and use that same address as the test student too. Students and officers are separate accounts, so that works.
   To email anyone else, verify a domain under **Domains** and set `EMAIL_FROM` to an address on it.

### 3. GitHub

```bash
cd ais-tracker
git remote add origin https://github.com/<you-or-club>/ais-tracker.git
git push -u origin main
```

Create the empty repository on github.com first (private is fine). `.env` is git-ignored, so keys never reach GitHub.

### 4. Vercel

1. vercel.com → **Add New → Project** → import the GitHub repository.
2. Add these **Environment Variables** (see `.env.example`):
   - `GMAIL_USER` and `GMAIL_APP_PASSWORD` (or `RESEND_API_KEY` and `EMAIL_FROM`)
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `EMAIL_FROM`: `AIS Tracker <onboarding@resend.dev>` until a domain is verified
   - `ALLOWED_EMAIL_DOMAINS`: `fiu.edu`
3. Deploy. Every later `git push` redeploys automatically.

GitHub Pages can't host this app: it only serves static files, and the app needs a server to keep the secret keys and set HttpOnly cookies.

## Run the test

1. On a laptop, open `https://<your-app>.vercel.app/admin` and sign in as `aortegay@fiu.edu` with the emailed code. Open the **QR codes** tab.
2. **First-timer:** scan *Test 1* with a phone and fill in the form. You should see "You're in" and get a welcome email with a confirm link.
3. **Regular:** scan *Test 2* with the same phone. You should get "You're in" with no form.
4. Scan *Test 2* again. It should say "Already checked in".
5. **New phone:** scan with a second phone (or a private browser tab), choose *I already registered*, then enter the email and the code.
6. On the laptop, the event pages update every 5 seconds. Test 1 shows the student as *First time* and Test 2 as *Returning*.

## Run locally

```bash
cp .env.example .env.local   # fill in the Supabase values; leave RESEND_API_KEY empty to print emails in the terminal
npm install
npm run dev                  # http://localhost:3000
```

## What's deliberately left out of this test build

Check in by name, the Google Sheet copy, the Checkerd import, creating and editing events in the UI, members editing their profile, role limits beyond "is an active officer", points, and NTAG 424 tags.
