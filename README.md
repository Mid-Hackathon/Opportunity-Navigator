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
  api/                Eligibility and other API routes
  opportunities/      Protected opportunity gap analysis
  progress/           Protected improvement progress tracker
  eligibility/        Eligibility page
  share/              Public, read-only eligibility results
  gap-analyzer/       Gap analyzer page
  profile/            Profile and completion pages
  search/             Opportunity search page
database/             Database assets and migrations
lib/supabase/         Browser, server, and admin Supabase clients
lib/eligibility.js    Eligibility checks
lib/gap.js            Requirement matching and improvement-step suggestions
scripts/              Project scripts
middleware.js         Supabase session refresh and page protection
```

Use an opportunity's `/opportunities/[id]/gap` page to compare its requirements
with your profile, get rule-based improvement suggestions, and update step
statuses. The `/progress` page summarizes completed steps across analyzed
opportunities.

Eligibility checks compare a signed-in student's profile with an opportunity's
structured requirements. Results can be shared through a public link; shared
pages show the outcome and score without exposing profile information.

After login or signup, users with an incomplete profile are sent to the
temporary `/profile` page. Its completion button is a placeholder until the
profile form is added.

To access the website publically, you may use the following deployed link :
 [https://opportunity-navigator-zali.vercel.app]
## Team workflow

Each team member works on their own branch. Do not commit project changes
directly to the shared default branch; open a pull request to integrate work.
