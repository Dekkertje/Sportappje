-- Bovenbeenomtrek bij de lichaamsmetingen
alter table public.body_measurements add column if not exists thigh numeric(5,1);
