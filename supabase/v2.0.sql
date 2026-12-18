-- Lumi et l'Étoile · v2.0 : vérifications plus strictes des attaques en ligne
-- À coller une fois dans Supabase (SQL Editor → New query → Run). Le jeu marche aussi sans : il revient alors à l'ancienne vérification.

create or replace function record_attack2(p_id uuid, p_secret text, p_defender uuid, p_stars int, p_pct int, p_army int, p_secs int) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare sv jsonb; h int; n int;
begin
  select save into sv from players where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  if p_defender = p_id then raise exception 'pas d''attaque contre soi-même'; end if;
  if p_pct < 0 or p_pct > 100 or p_stars < 0 or p_stars > 3 then raise exception 'résultat invalide'; end if;
  if p_stars = 3 and p_pct < 100 then raise exception 'résultat invalide'; end if;
  if p_stars >= 2 and p_pct < 50 then raise exception 'résultat invalide'; end if;
  -- l'armée ne peut pas dépasser ce que permet le château de la sauvegarde envoyée au serveur (10 + 5 places par niveau)
  h := coalesce((select max((b->>'l')::int) from jsonb_array_elements(coalesce(sv->'vil'->'b', '[]'::jsonb)) b where b->>'t' = 'hall'), 1);
  if p_army is null or p_army < 0 or p_army > 10 + 5 * h then raise exception 'armée trop grande pour ce château'; end if;
  -- un village ne se rase pas en quelques secondes
  if p_secs is null or (p_stars = 3 and p_secs < 20) or (p_stars >= 1 and p_secs < 5) then raise exception 'attaque trop rapide'; end if;
  if exists (select 1 from attacks where attacker = p_id and defender = p_defender and created_at > now() - interval '10 minutes') then
    raise exception 'trop tôt';
  end if;
  select count(*) into n from attacks where attacker = p_id and created_at > now() - interval '1 day';
  if n >= 40 then raise exception 'limite de 40 attaques par jour atteinte'; end if;
  insert into attacks(attacker, defender, stars, pct) values (p_id, p_defender, p_stars, p_pct);
end $$;

grant execute on function record_attack2(uuid, text, uuid, int, int, int, int) to anon;
