-- Patla.tv Supabase şeması
-- Supabase Dashboard > SQL Editor'e yapıştır ve çalıştır

create table if not exists videos (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  url         text not null,
  embed_url   text not null,
  category    text not null default 'diger',
  nickname    text not null default 'Anonim',
  vote_count  integer not null default 0,
  week_number integer not null,
  year        integer not null,
  created_at  timestamptz not null default now()
);

create table if not exists votes (
  id         uuid primary key default gen_random_uuid(),
  video_id   uuid references videos(id) on delete cascade,
  voter_key  text not null,  -- localStorage'dan gelen anonim key
  created_at timestamptz not null default now(),
  unique(video_id, voter_key)
);

-- Vote count otomatik güncelle
create or replace function update_vote_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update videos set vote_count = vote_count + 1 where id = NEW.video_id;
  elsif TG_OP = 'DELETE' then
    update videos set vote_count = vote_count - 1 where id = OLD.video_id;
  end if;
  return null;
end;
$$ language plpgsql;

drop trigger if exists on_vote on votes;
create trigger on_vote
after insert or delete on votes
for each row execute function update_vote_count();

-- RLS (Row Level Security)
alter table videos enable row level security;
alter table votes  enable row level security;

create policy "Herkes görebilir" on videos for select using (true);
create policy "Herkes ekleyebilir" on videos for insert with check (true);

create policy "Herkes görebilir" on votes for select using (true);
create policy "Herkes oy verebilir" on votes for insert with check (true);
create policy "Kendi oyunu silebilir" on votes for delete using (true);
