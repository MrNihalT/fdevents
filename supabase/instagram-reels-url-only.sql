-- Run in Supabase SQL Editor after schema.sql and managed-content.sql.
-- Safe to rerun. Preserves all existing reels, legacy covers and other content.
-- New reels need only id, shortcode and url in the existing JSON payload.
begin;

update public.app_entries
set payload = payload || jsonb_build_object(
  'url', 'https://www.instagram.com/reel/' || (payload->>'shortcode') || '/'
)
where kind = 'reel'
  and payload->>'shortcode' ~ '^[A-Za-z0-9_-]{5,64}$';

create index if not exists app_entries_reel_shortcode_idx
  on public.app_entries ((payload->>'shortcode')) where kind = 'reel';

commit;

-- Verify the saved links. No title, description or cover is required.
select id, payload->>'url' as instagram_url
from public.app_entries
where kind = 'reel'
order by created_at desc;
