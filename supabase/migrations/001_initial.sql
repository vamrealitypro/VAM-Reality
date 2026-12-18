create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null,
  client text not null default '',
  year integer not null,
  description text not null default '',
  cover_url text not null default '',
  gallery_urls text[] not null default '{}',
  video_url text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  capabilities text[] not null default '{}',
  image_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  project_type text not null,
  brief text not null,
  status text not null default 'new' check (status in ('new','read','contacted','closed')),
  created_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text unique not null,
  public_url text not null,
  alt_text text not null default '',
  size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

create table public.website_settings (
  id text primary key,
  logo_text text not null default 'VAM',
  company_name text not null default 'VAM',
  contact_email text not null default '',
  contact_phone text not null default '',
  hero_headline text not null default 'Crafting Digital Memories',
  hero_image_url text not null default '',
  social_links jsonb not null default '{}',
  seo_title text not null default '',
  seo_description text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.services enable row level security;
alter table public.inquiries enable row level security;
alter table public.media enable row level security;
alter table public.website_settings enable row level security;

create policy "Published projects are public"
  on public.projects for select
  using (status = 'published');

create policy "Admins manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Services are public"
  on public.services for select
  using (true);

create policy "Admins manage services"
  on public.services for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Visitors submit inquiries"
  on public.inquiries for insert
  with check (true);

create policy "Admins manage inquiries"
  on public.inquiries for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Media is public"
  on public.media for select
  using (true);

create policy "Admins manage media"
  on public.media for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Settings are public"
  on public.website_settings for select
  using (true);

create policy "Admins manage settings"
  on public.website_settings for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins read profiles"
  on public.profiles for select
  using (public.is_admin() or id = auth.uid());

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

create policy "Public media read"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "Admins upload media"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

create policy "Admins update media"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

create policy "Admins delete media"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role) values (new.id, 'user');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
