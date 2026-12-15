-- Petit Héros 1.9 : boss de clan, contrôle des attaques de guerre et classement calculé par le serveur.
-- À lancer une fois dans Supabase (SQL Editor, puis Run). Sans risque si on le relance.

-- 1. Boss de clan : un boss par clan et par semaine, ses PV sont gardés ici
create table if not exists clan_boss(
  clan uuid not null references clans(id) on delete cascade,
  week int not null,
  hp numeric not null,
  max numeric not null,
  primary key (clan, week)
);
alter table clan_boss enable row level security;
drop policy if exists "lecture boss de clan" on clan_boss;
create policy "lecture boss de clan" on clan_boss for select to anon using (true);

create table if not exists clan_hits(
  id bigint generated always as identity primary key,
  player uuid references players(id) on delete cascade,
  clan uuid,
  week int,
  dmg numeric,
  created_at timestamptz not null default now()
);
alter table clan_hits enable row level security;
drop policy if exists "lecture coups de clan" on clan_hits;
create policy "lecture coups de clan" on clan_hits for select to anon using (true);

-- Une attaque rapporte au plus 10 points ; 3 attaques par jour, une toutes les 10 minutes ; 150 PV par membre.
create or replace function hit_clan_boss(p_id uuid, p_secret text, p_dmg numeric) returns numeric
language plpgsql security definer set search_path = public, extensions as $$
declare c uuid; wk int; n int; d numeric; left numeric;
begin
  select clan into c from players where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  if c is null then raise exception 'pas de clan'; end if;
  wk := floor((extract(epoch from now()) / 86400 + 3) / 7);
  if exists (select 1 from clan_hits where player = p_id and created_at > now() - interval '10 minutes') then raise exception 'trop tôt'; end if;
  if (select count(*) from clan_hits where player = p_id and created_at > date_trunc('day', now())) >= 3 then raise exception 'plus d''attaque aujourd''hui'; end if;
  select count(*) into n from players where clan = c;
  insert into clan_boss(clan, week, hp, max) values (c, wk, 150 * greatest(n, 1), 150 * greatest(n, 1)) on conflict do nothing;
  d := least(10, greatest(0, coalesce(p_dmg, 0)));
  update clan_boss set hp = greatest(0, hp - d) where clan = c and week = wk returning hp into left;
  insert into clan_hits(player, clan, week, dmg) values (p_id, c, wk, d);
  return left;
end $$;
grant execute on function hit_clan_boss(uuid, text, numeric) to anon;

-- 2. Guerres : une attaque par adversaire toutes les 10 minutes, et des étoiles cohérentes avec le pourcentage détruit
create or replace function record_attack(p_id uuid, p_secret text, p_defender uuid, p_stars int, p_pct int) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from players where id = p_id and secret_hash = crypt(p_secret, secret_hash)) then
    raise exception 'joueur ou code secret invalide';
  end if;
  if p_defender = p_id then raise exception 'pas d''attaque contre soi-même'; end if;
  if p_pct < 0 or p_pct > 100 or p_stars < 0 or p_stars > 3 then raise exception 'résultat invalide'; end if;
  if p_stars = 3 and p_pct < 100 then raise exception 'résultat invalide'; end if;
  if p_stars >= 2 and p_pct < 50 then raise exception 'résultat invalide'; end if;
  if exists (select 1 from attacks where attacker = p_id and defender = p_defender and created_at > now() - interval '10 minutes') then
    raise exception 'trop tôt';
  end if;
  insert into attacks(attacker, defender, stars, pct) values (p_id, p_defender, p_stars, p_pct);
end $$;

-- 3. Classement : la zone et la vague viennent de la sauvegarde envoyée au serveur, plus du téléphone seul
create or replace function save_stats(p_id uuid, p_secret text, p_stats jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare sv jsonb; st jsonb;
begin
  select save into sv from players where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  st := p_stats;
  if sv is not null and sv ? 'maxZone' then
    st := st || jsonb_build_object(
      'z', greatest(coalesce((sv->>'maxZone')::numeric, 0), coalesce((sv->'stats'->>'zmax')::numeric, 0)),
      'd', coalesce((sv->'def'->>'cleared')::numeric, 0));
  end if;
  update players set stats = st where id = p_id;
end $$;
