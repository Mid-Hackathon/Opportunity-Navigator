# Opportunity Navigator

Opportunity Navigator helps students in Pakistan discover scholarships and
internships. The app uses Next.js App Router, JavaScript, Tailwind CSS, and
Supabase.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add your Supabase and AI credentials.
   Keep `SUPABASE_SECRET_KEY` and `AI_API_KEY` server-side; never expose them in
   browser code or commit real credentials.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Project structure

```text
app/
  (auth)/login/       Login page
  (auth)/signup/      Signup page
  api/                API route placeholders
  eligibility/        Eligibility page
  gap-analyzer/       Gap analyzer page
  profile/            Profile page
  search/             Opportunity search page
database/             Database assets and migrations
lib/supabase/         Browser, server, and admin Supabase clients
scripts/              Project scripts
middleware.js         Supabase session refresh and page protection
```

## Team workflow

Each team member works on their own branch. Do not commit project changes
directly to the shared default branch; open a pull request to integrate work.
