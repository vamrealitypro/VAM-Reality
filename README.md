# VAM — Multimedia Design & Execution Studio

Premium Next.js, TypeScript, Tailwind CSS and Supabase website with a protected admin panel.

## Local setup

1. Install Node.js 22+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase URL and anon key.
5. Apply `supabase/migrations/001_initial.sql`, `002_seed.sql`, `003_site_content.sql`, `004_live_content_updates.sql`, and `005_project_image_frames.sql` in order in the Supabase SQL editor.
6. In Supabase Realtime settings, disable public access so the private content-sync channel uses its RLS policy.
7. Create an administrator account in Supabase Auth.
8. Set that user's profile role to `admin`:
   `update public.profiles set role='admin' where id='AUTH_USER_UUID';`
9. Run `npm run dev`.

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
- Live content-change broadcasts for projects, services and website settings. The broadcast contains no row data.
- Normalized cover and gallery frame metadata for responsive project-image crops. Apply migration `005_project_image_frames.sql` before editing or saving project crops.

Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. The application uses the anon key plus authenticated user sessions for admin operations.

## Vercel deployment

1. Push the project to GitHub.
2. Import it in Vercel.
3. Add the three environment variables from `.env.example`.
4. Deploy.

The public pages read projects, services and website settings from Supabase. Open website and admin tabs refresh their server-rendered content when those tables change in Supabase.
