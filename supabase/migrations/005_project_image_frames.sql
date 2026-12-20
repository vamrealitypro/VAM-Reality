alter table public.projects
  add column if not exists image_frames jsonb not null
  default '{"version":2,"cover":null,"gallery":[]}'::jsonb;

update public.projects as project
set image_frames = jsonb_build_object(
  'version', 2,
  'cover', null,
  'gallery', coalesce(
    (
      select jsonb_agg('null'::jsonb order by gallery_item.ordinality)
      from unnest(project.gallery_urls) with ordinality as gallery_item(url, ordinality)
    ),
    '[]'::jsonb
  )
)
where project.image_frames = '{"version":2,"cover":null,"gallery":[]}'::jsonb;

comment on column public.projects.image_frames is
  'Normalized project image frame settings. Cover and each gallery item retain their original image URL and focal crop metadata.';
