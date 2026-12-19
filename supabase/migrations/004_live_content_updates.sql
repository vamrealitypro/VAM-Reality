create or replace function public.broadcast_site_content_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    jsonb_build_object('table', TG_TABLE_NAME, 'operation', TG_OP),
    'content_changed',
    'site-content',
    true
  );
  return null;
end;
$$;

revoke all on function public.broadcast_site_content_change() from public, anon, authenticated;

drop policy if exists "Clients can receive site content change broadcasts" on realtime.messages;
create policy "Clients can receive site content change broadcasts"
on realtime.messages
for select
to anon, authenticated
using (
  (select realtime.topic()) = 'site-content'
);

drop trigger if exists projects_broadcast_content_change on public.projects;
create trigger projects_broadcast_content_change
after insert or update or delete on public.projects
for each row execute function public.broadcast_site_content_change();

drop trigger if exists services_broadcast_content_change on public.services;
create trigger services_broadcast_content_change
after insert or update or delete on public.services
for each row execute function public.broadcast_site_content_change();

drop trigger if exists website_settings_broadcast_content_change on public.website_settings;
create trigger website_settings_broadcast_content_change
after insert or update or delete on public.website_settings
for each row execute function public.broadcast_site_content_change();
