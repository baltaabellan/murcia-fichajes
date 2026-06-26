-- Añade la liga de origen del jugador (null si está libre)
alter table candidatos add column if not exists liga text;
