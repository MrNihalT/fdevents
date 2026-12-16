-- Run after schema.sql. Existing photos, videos and reviews are preserved.
create table if not exists public.app_entries (
  id uuid primary key,
  kind text not null check (kind in ('promotion','service','reel','guest-review')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.app_entries enable row level security;
-- Server-only access: no anon/authenticated policies, especially for pending reviews.
revoke all on public.app_entries from anon, authenticated;
grant all on public.app_entries to service_role;
create index if not exists app_entries_kind_idx on public.app_entries(kind);

create table if not exists public.review_invitations (
  id uuid primary key,
  name text not null,
  event text not null default '',
  code_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked boolean not null default false
);
alter table public.review_invitations enable row level security;
revoke all on public.review_invitations from anon, authenticated;
grant all on public.review_invitations to service_role;

-- Lock the invitation so simultaneous requests cannot redeem a code twice.
create or replace function public.submit_invited_review(p_code_hash text, p_rating integer, p_quote text)
returns void language plpgsql security definer set search_path = '' as $$
declare invitation public.review_invitations%rowtype;
begin
  if p_rating is null or p_rating < 1 or p_rating > 5 or p_quote is null or length(trim(p_quote)) < 10 or length(p_quote) > 2000 then
    raise exception 'Invalid review';
  end if;
  select * into invitation from public.review_invitations
    where code_hash = p_code_hash and used_at is null and not revoked and expires_at > now() for update;
  if not found then raise exception 'Invalid invitation'; end if;
  insert into public.app_entries (id,kind,payload) values (invitation.id,'guest-review',jsonb_build_object(
    'id',invitation.id,'name',invitation.name,'event',invitation.event,'rating',p_rating,
    'quote',trim(p_quote),'status','pending','createdAt',now()));
  update public.review_invitations set used_at = now() where id = invitation.id;
end;
$$;
revoke all on function public.submit_invited_review(text, integer, text) from public, anon, authenticated;
grant execute on function public.submit_invited_review(text, integer, text) to service_role;

-- Prevent two simultaneous admin submissions from publishing the same service URL.
create unique index if not exists app_entries_service_slug_idx
  on public.app_entries ((payload->>'slug')) where kind = 'service';
