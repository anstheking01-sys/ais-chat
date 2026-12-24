-- انسخ ده في Supabase > SQL Editor ودوس Run
create table if not exists public.app_state (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

drop policy if exists "own row only" on public.app_state;
create policy "own row only" on public.app_state
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.app_state to authenticated;

-- الصور: مخزن خاص، وكل مستخدم يشوف فولدره بس
insert into storage.buckets (id, name, public) values ('chat-images', 'chat-images', false)
on conflict (id) do nothing;

drop policy if exists "own images" on storage.objects;
create policy "own images" on storage.objects
  for all to authenticated
  using (bucket_id = 'chat-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'chat-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
