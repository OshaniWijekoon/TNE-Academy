# Deploying TN English Academy (TNE) to Vercel + Supabase

This guide takes about **5 minutes** and runs completely on the **free tiers** of both Supabase and Vercel.

## Step 1 — Set up Supabase (Database + PDF Storage)

1. Go to [https://supabase.com](https://supabase.com) and create a free account and a new project.
2. In your Supabase dashboard, open **SQL Editor** → **New query**.
3. Open [`supabase/schema.sql`](./supabase/schema.sql), copy the full SQL script, paste it into the editor, and click **Run**.
   - This creates:
     - `public.academy_state` (stores notices, grades 1–11 content, tasks, quizzes, timetable, contact info, and teacher PIN)
     - `public.quiz_submissions` (stores student quiz scores safely with RLS enabled)
     - `tne-uploads` public Storage bucket (stores uploaded PDFs and worksheets so students can download them)
4. Go to **Project Settings** → **API** and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **`service_role` secret key** *(keep this private — server-side only)*

## Step 2 — Push Project to GitHub

1. Create a new repository on GitHub (e.g., `tne-english-academy`).
2. Upload/push the contents of `tne-english-academy/` (do **not** commit `node_modules/`, `.next/`, or `.env.local` — `.gitignore` already excludes them).

## Step 3 — Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com), click **Add New…** → **Project**, and import your GitHub repository.
2. Open **Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase `service_role` key |
   | `SUPABASE_STORAGE_BUCKET` | `tne-uploads` |
   | `SESSION_SECRET` | Any random 32+ character string |
   | `TEACHER_PIN` | Your chosen initial PIN (defaults to `1234` if omitted) |

3. Click **Deploy**.

## Step 4 — Verify Everything Works

1. Open `https://<your-vercel-domain>/api/health` — it should return:
   ```json
   { "ok": true, "storage": "supabase" }
   ```
2. Open `https://<your-vercel-domain>/` — on first visit, the app automatically seeds all 11 grades, default notices, timetable, and 55 quiz questions into Supabase.
3. Open `https://<your-vercel-domain>/teacher`, log in with your `TEACHER_PIN` (default `1234`), and confirm the top badge reads **Cloud Sync · Supabase**.

## Upload Size Note

- On Vercel serverless functions, direct file uploads are capped at **4 MB** per file.
- For larger PDFs or videos, upload them to Google Drive and paste the link under **Add Google Drive / External Resource Link** inside the Teacher Portal.
