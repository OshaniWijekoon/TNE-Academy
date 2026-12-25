# TN English Academy (TNE) — Grades 1–11 Student Hub & Teacher Portal

A full-stack Next.js website built from all 16 TN English Academy (TNE) SVG page designs, covering **Home**, **Primary (Grades 1–5)**, **Junior Secondary (Grades 6–9)**, **O-Level (Grades 10–11)**, **all 11 individual Grade pages (Grades 1–11)**, **Timetable & Contact**, and a PIN-protected **Teacher Portal**.

## Features

- **Exact TNE Brand Design**: Crimson `#B91C1C`, clean white/gray `#F9FAFB` surfaces, Inter typography, rounded cards with signature crimson accent bars, responsive mobile menu.
- **One-Tap Grade Navigation**: Quick jump pills for Grades 1–11 on the Home page, plus dedicated section hubs (`/primary`, `/junior`, `/o-level`) and Previous/Next navigation on every grade page.
- **Interactive Class Files**: Expandable `01 Weekly Notes & Tutes`, `02 Grammar & Vocabulary Guides`, and `03 Past Papers & Marking Schemes` folders on every grade page. Includes real auto-generated downloadable PDF worksheets out of the box plus teacher-uploaded files and Google Drive links.
- **Weekly Homework Checklists**: Students can check off weekly tasks (saved locally in their browser).
- **Auto-Graded Quizzes**: 55 built-in English multiple-choice questions (5 per grade across Grades 1–11) with instant scoring, explanations, optional Google Form linking, and teacher-visible score history.
- **Teacher Portal (`/teacher`)**:
  - Default local setup PIN: **`1234`** (change it anytime under *Timetable & Contact*).
  - Manage Home Notice Board, upload files or add Google Drive links per grade, edit homework tasks, build/edit quizzes, view student quiz scores, edit the weekly class timetable, and update WhatsApp/email contact details.
- **Dual Storage (Local + Production Cloud)**:
  - **Local development**: automatically persists to `data/academy-data.json` and `public/uploads/grade-XX/` with zero setup.
  - **Vercel + Supabase production**: set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to switch automatically to Supabase Postgres + Storage (no code changes or extra npm packages needed).

## Getting Started (Local)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploying to Vercel + Supabase

Follow the 5-minute step-by-step guide in [`DEPLOY_VERCEL_SUPABASE.md`](./DEPLOY_VERCEL_SUPABASE.md) using the ready-to-run SQL script at [`supabase/schema.sql`](./supabase/schema.sql) and env template [`.env.example`](./.env.example).

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript type check
- `npm run lint` — Run ESLint
