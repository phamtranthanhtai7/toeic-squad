# TOEIC Squad — Study Group Web App

A collaborative TOEIC study platform built for 5+ learners using **Next.js (Vercel) + Cloudflare D1 + Cloudflare R2**.

## Features
- **Group Invite Accounts (`admin` / `member`)**: Email/username + password authentication with HTTP-only session cookies stored in Cloudflare D1 and protected by a shared `GROUP_INVITE_CODE`.
- **Group Study Dashboard**: Personal accuracy & daily streak, **Weekly Group Leaderboard**, and **Top 5 Most-Missed Group Questions**.
- **Practice Engine (Parts 1–7)**:
  - **Study Mode** (instant check + grammar explanation) and **Timed Mode** (countdown timer + full grading).
  - **Listening Audio Player** with playback speed (`0.75x`, `1x`, `1.25x`), `-5s` rewind, Part 1 image support, toggleable transcript, and browser voice fallback when no MP3 is attached yet.
  - **Per-Question Group Discussions** so members can explain tricky grammar/vocabulary to each other.
- **Shared Vocabulary Flashcards (SM-2 Spaced Repetition)**: One shared TOEIC word deck that anyone in the group can add to, with individual review schedules (`Again / Hard / Good / Easy`) and pronunciation.
- **Mistake Bank & Bookmarks**: Automatically collects missed and bookmarked questions, filterable by TOEIC Part 1–7, with interactive retry.
- **Admin Studio (`/admin`)**:
  - **Direct Browser → Cloudflare R2 Upload** via presigned PUT URLs (bypasses Vercel's 4.5MB serverless body limit for large TOEIC listening MP3s).
  - **JSON Practice Set Importer** with a ready-to-edit template.
  - **Member Role Management** & Group Invite Code display.

---

## 1. Run Locally (Zero Cloud Setup Needed)

When Cloudflare env vars are empty, the app automatically runs on a local SQLite database (`.data/local.sqlite`) pre-seeded with sample Part 3/5/7 TOEIC sets and 10 business vocabulary cards, saving media uploads to `public/uploads/`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):
- **Seeded local admin:** `admin` / `admin1234`
- **Default group invite code:** `TOEIC2026`

---

## 2. Set Up Cloudflare D1 (Database)

1. Install Wrangler or use `npx wrangler login` to sign in to Cloudflare.
2. Create your D1 database:
   ```bash
   npx wrangler d1 create toeic-squad-db
   ```
   Copy the `database_id` from the output.
3. Apply the schema:
   ```bash
   npx wrangler d1 execute toeic-squad-db --remote --file=db/schema.sql
   ```
4. *(Optional)* Load starter TOEIC questions and vocabulary:
   ```bash
   npx wrangler d1 execute toeic-squad-db --remote --file=db/seed.sql
   ```
5. In the **Cloudflare Dashboard → My Profile → API Tokens**, create a Custom Token with permission:
   - **Account → D1 → Edit**
6. Note your **Account ID** (visible in the Cloudflare dashboard URL / sidebar).

> **Tip:** On a fresh D1 database, the **very first user** who registers via `/login` (Join Group) automatically receives the `admin` role.

---

## 3. Set Up Cloudflare R2 (Listening MP3s & Part 1 Images)

1. In **Cloudflare Dashboard → R2 Object Storage**, click **Create bucket** (e.g., `toeic-media`).
2. Under the bucket's **Settings → Public Access**, enable the **`r2.dev` subdomain** (or attach a custom domain) and copy the public URL (e.g., `https://pub-xxxxxxxx.r2.dev`).
3. Under the bucket's **Settings → CORS Policy**, add the following JSON so the Admin page can upload MP3s directly from the browser to R2:
   ```json
   [
     {
       "AllowedOrigins": [
         "http://localhost:3000",
         "https://your-app.vercel.app"
       ],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
4. In **R2 → Manage R2 API Tokens**, create an API token with **Object Read & Write** for your `toeic-media` bucket and copy:
   - `Access Key ID`
   - `Secret Access Key`

> **Audio Tip:** Compress full TOEIC listening MP3s to **64 kbps mono** (`ffmpeg -i input.mp3 -ac 1 -b:a 64k output.mp3`) — crisp speech quality at ~12MB per full test, so R2's 10GB free tier holds 800+ listening tracks with $0 egress fees.

---

## 4. Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository in **Vercel** (`Framework Preset: Next.js`).
3. Add these **Environment Variables** in Vercel Project Settings:
   - `GROUP_INVITE_CODE` (pick a secret code for your study group)
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_D1_DATABASE_ID`
   - `CLOUDFLARE_API_TOKEN`
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME`
   - `R2_PUBLIC_URL`
4. Click **Deploy**, register the first account using your `GROUP_INVITE_CODE` (you will become `admin`), and share the URL + invite code with your study group!
