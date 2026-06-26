-- Añade ciudad de nacimiento a candidatos (relevante para el modelo de
-- proximidad geográfica y para que el usuario valore el fichaje)
alter table candidatos add column if not exists ciudad_nacimiento text;
