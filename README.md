# VAM — Multimedia Design & Execution Studio

Premium Next.js, TypeScript, Tailwind CSS and Supabase website with a protected admin panel.

## Local setup

1. Install Node.js 22+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase URL and anon key.
5. Apply `supabase/migrations/001_initial.sql`, `002_seed.sql`, and `003_site_content.sql` in order in the Supabase SQL editor.
6. Create an administrator account in Supabase Auth.
7. Set that user's profile role to `admin`:
   `update public.profiles set role='admin' where id='AUTH_USER_UUID';`
8. Run `npm run dev`.

## Commands

- `npm run dev` — local development
- `npm run typecheck` — TypeScript validation
- `npm run build` — production build
- `npm run start` — production server

## Supabase

The migrations create:

- Projects, services, inquiries, media and website settings tables.
- Public read policies for published content.
- Admin-only management policies.
- Public inquiry submission.
- `media` storage bucket and storage policies.
- Automatic user profile creation.

Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. The application uses the anon key plus authenticated user sessions for admin operations.

## Vercel deployment

1. Push the project to GitHub.
2. Import it in Vercel.
3. Add the three environment variables from `.env.example`.
4. Deploy.

The public pages use sample data when Supabase environment variables are absent, while database-backed pages become active after Supabase is configured.
