-- Petit Héros 1.5.1 : « quitter le clan » refuse un faux code, comme les autres fonctions.
create or replace function leave_clan(p_id uuid, p_secret text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  update players set clan = null where id = p_id and secret_hash = crypt(p_secret, secret_hash);
  if not found then raise exception 'joueur ou code secret invalide'; end if;
  delete from clans c where not exists (select 1 from players p where p.clan = c.id);
end $$;
