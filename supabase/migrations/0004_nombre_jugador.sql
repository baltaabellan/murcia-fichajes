alter table partidas add column if not exists nombre_jugador text;
create index if not exists idx_partidas_puntos on partidas using btree (((resultado->>'puntos')::int) desc);
