alter table public.website_settings
  add column if not exists content_image_frames jsonb not null default '{}';

alter table public.services
  add column if not exists image_frame jsonb;
