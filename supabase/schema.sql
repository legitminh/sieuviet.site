-- siêw việt accounts: each signed-in user's shortcut words. Run once in the Supabase SQL editor.
create table if not exists public.shortcuts (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The keyboard (KeyboardProfile.id) the shortcut belongs to, and that keyboard's language.
  keyboard_id text not null check (char_length(keyboard_id) between 1 and 64),
  language text not null check (language in ('vi', 'en', 'zh')),
  trigger text not null check (char_length(trigger) between 1 and 32 and trigger !~ '\s'),
  replacement text not null check (char_length(replacement) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, keyboard_id, trigger)
);
create index if not exists shortcuts_user on public.shortcuts (user_id);

-- Each user reads and writes only their own rows.
alter table public.shortcuts enable row level security;
drop policy if exists "own shortcuts" on public.shortcuts;
create policy "own shortcuts" on public.shortcuts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.shortcuts to authenticated;
