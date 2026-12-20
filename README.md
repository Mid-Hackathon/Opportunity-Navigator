# Opportunity Navigator

Opportunity Navigator helps students in Pakistan discover scholarships and
internships. The app uses Next.js App Router, JavaScript, Tailwind CSS, and
Supabase.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set the required authentication
   variables:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-project-anon-key
   ```

   Authentication uses only the public anon key. Keep `SUPABASE_SECRET_KEY`
   and `AI_API_KEY` server-side for existing server integrations, and never
   commit real credentials. `.env.local` is ignored by git.

   To enable Google sign-in, configure the Google provider in Supabase Auth
   with your OAuth credentials, add Supabase's callback URL in Google Cloud,
   and add your app's `/auth/callback` URL to Supabase's allowed redirect URLs.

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
  (auth)/forgot-password/
  (auth)/reset-password/
  dashboard/          Protected account dashboard
  profile/            Temporary profile-completion page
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

After login or signup, users with an incomplete profile are sent to the
temporary `/profile` page. Its completion button is a placeholder until the
profile form is added.

## Team workflow

Each team member works on their own branch. Do not commit project changes
directly to the shared default branch; open a pull request to integrate work.
