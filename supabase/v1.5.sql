-- Petit Héros 1.5 : classement, cadeaux entre amis, clans et journal anti-triche.
-- À coller une seule fois dans Supabase : SQL Editor, puis Run. Sans risque si on le relance.

-- 1. Statistiques publiques (classement) et clan de chaque joueur
alter table players add column if not exists stats jsonb not null default '{}'::jsonb;
alter table players add column if not exists clan uuid;
create or replace view public_players as
  select id, name, village, power, updated_at, stats, clan from players;
grant select on public_players to anon;

create or replace function save_stats(p_id uuid, p_secret text, p_stats jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  update players set stats = p_stats where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
end $$;
grant execute on function save_stats(uuid, text, jsonb) to anon;

-- 2. Cadeaux : un par ami et par jour
create table if not exists gifts(
  id bigint generated always as identity primary key,
  sender uuid not null references players(id) on delete cascade,
  receiver uuid not null references players(id) on delete cascade,
  day date not null default current_date,
  claimed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (sender, receiver, day)
);
alter table gifts enable row level security;

create or replace function send_gift(p_id uuid, p_secret text, p_to uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from players where id = p_id and secret_hash = crypt(p_secret, secret_hash)) then
    raise exception 'joueur ou code secret invalide';
  end if;
  if p_to = p_id then raise exception 'pas de cadeau à soi-même'; end if;
  insert into gifts(sender, receiver) values (p_id, p_to) on conflict do nothing;
end $$;

create or replace function claim_gifts(p_id uuid, p_secret text) returns table(sender_name text)
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from players where id = p_id and secret_hash = crypt(p_secret, secret_hash)) then
    raise exception 'joueur ou code secret invalide';
  end if;
  return query
    with c as (update gifts set claimed = true where receiver = p_id and not claimed returning sender)
    select pl.name from c join players pl on pl.id = c.sender;
end $$;

create or replace function sent_gifts_today(p_id uuid) returns setof uuid
language sql security definer set search_path = public as $$
  select receiver from gifts where sender = p_id and day = current_date;
$$;
grant execute on function send_gift(uuid, text, uuid) to anon;
grant execute on function claim_gifts(uuid, text) to anon;
grant execute on function sent_gifts_today(uuid) to anon;

-- 3. Clans de 5 joueurs maximum
create table if not exists clans(
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 20),
  created_at timestamptz not null default now()
);
alter table clans enable row level security;
drop policy if exists "lecture des clans" on clans;
create policy "lecture des clans" on clans for select to anon using (true);

create or replace function create_clan(p_id uuid, p_secret text, p_name text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare v uuid;
begin
  if not exists (select 1 from players where id = p_id and secret_hash = crypt(p_secret, secret_hash)) then
    raise exception 'joueur ou code secret invalide';
  end if;
  insert into clans(name) values (trim(p_name)) returning id into v;
  update players set clan = v where id = p_id;
  return v;
end $$;

create or replace function join_clan(p_id uuid, p_secret text, p_clan uuid) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from players where id = p_id and secret_hash = crypt(p_secret, secret_hash)) then
    raise exception 'joueur ou code secret invalide';
  end if;
  if (select count(*) from players where clan = p_clan) >= 5 then raise exception 'clan complet'; end if;
  update players set clan = p_clan where id = p_id;
end $$;

create or replace function leave_clan(p_id uuid, p_secret text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  update players set clan = null where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  delete from clans c where not exists (select 1 from players p where p.clan = c.id);
end $$;
grant execute on function create_clan(uuid, text, text) to anon;
grant execute on function join_clan(uuid, text, uuid) to anon;
grant execute on function leave_clan(uuid, text) to anon;

-- 4. Journal anti-triche : visible seulement par toi, dans Table Editor > cheat_log
create table if not exists cheat_log(
  id bigint generated always as identity primary key,
  player uuid references players(id) on delete cascade,
  name text,
  reason text not null,
  created_at timestamptz not null default now()
);
alter table cheat_log enable row level security;

create or replace function save_progress(p_id uuid, p_secret text, p_save jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare old jsonb; mins numeric; nm text;
  d_packs numeric; d_lvl numeric; d_souls numeric; d_stars numeric;
begin
  select save, extract(epoch from now() - coalesce(save_at, now() - interval '1 day')) / 60, name into old, mins, nm
    from players where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  if old is not null and old ? 'lvl' then
    d_packs := coalesce((p_save->>'packs')::numeric, 0) - coalesce((old->>'packs')::numeric, 0);
    d_lvl   := coalesce((p_save->>'lvl')::numeric, 0) - coalesce((old->>'lvl')::numeric, 0);
    d_souls := coalesce((p_save->'reb'->>'souls')::numeric, 0) - coalesce((old->'reb'->>'souls')::numeric, 0);
    d_stars := coalesce((p_save->>'stars')::numeric, 0) - coalesce((old->>'stars')::numeric, 0);
    if d_packs > 100 then insert into cheat_log(player, name, reason) values (p_id, nm, '+' || d_packs || ' paquets en ' || round(mins) || ' min'); end if;
    if d_lvl > 30 and mins < 30 then insert into cheat_log(player, name, reason) values (p_id, nm, '+' || d_lvl || ' niveaux en ' || round(mins) || ' min'); end if;
    if d_souls > 500 then insert into cheat_log(player, name, reason) values (p_id, nm, '+' || d_souls || ' âmes en ' || round(mins) || ' min'); end if;
    if d_stars > 2000 then insert into cheat_log(player, name, reason) values (p_id, nm, '+' || d_stars || ' étoiles en ' || round(mins) || ' min'); end if;
  end if;
  update players set save = p_save, save_at = now() where id = p_id;
end $$;
