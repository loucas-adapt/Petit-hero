-- Petit Héros 1.7 : à lancer une fois dans Supabase (SQL Editor, puis Run). Sans risque si on le relance.

-- « Quitter le clan » refuse un faux code, comme les autres fonctions.
create or replace function leave_clan(p_id uuid, p_secret text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  update players set clan = null where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  delete from clans c where not exists (select 1 from players p where p.clan = c.id);
end $$;

-- Journal anti-triche : signale aussi une sauvegarde modifiée à la main et un téléphone à la mauvaise heure.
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
    if coalesce((p_save->>'edited')::numeric, 0) > coalesce((old->>'edited')::numeric, 0) then
      insert into cheat_log(player, name, reason) values (p_id, nm, 'sauvegarde modifiée à la main');
    end if;
    if coalesce((p_save->>'tmax')::numeric, 0) > extract(epoch from now()) * 1000 + 3600000 then
      insert into cheat_log(player, name, reason) values (p_id, nm, 'horloge du téléphone en avance');
    end if;
  end if;
  update players set save = p_save, save_at = now() where id = p_id;
end $$;
