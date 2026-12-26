-- Site Fix Report — initial schema (SPEC §3 + atomic claim from §4)
-- Written only. Do not run against a remote database without owner approval.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables (SPEC §3)
-- ---------------------------------------------------------------------------

create table public.reports (
  id         uuid primary key default gen_random_uuid(),
  -- Random slug, at least 128 bits: base64url of 16 bytes is 22 chars.
  slug       text not null unique
               check (slug ~ '^[A-Za-z0-9_-]+$' and char_length(slug) >= 22),
  title      text not null check (char_length(btrim(title)) > 0),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.pages (
  id         uuid primary key default gen_random_uuid(),
  report_id  uuid not null references public.reports (id) on delete cascade,
  label      text not null check (char_length(btrim(label)) > 0),
  created_at timestamptz not null default now(),
  unique (report_id, label)
);

create table public.scans (
  id                     uuid primary key default gen_random_uuid(),
  page_id                uuid not null references public.pages (id) on delete cascade,
  url                    text not null check (char_length(btrim(url)) > 0),
  status                 text not null default 'queued'
                           check (status in ('queued', 'running', 'done', 'failed')),
  permission_confirmed_at timestamptz not null,
  created_at             timestamptz not null default now()
);

create index scans_page_created_idx on public.scans (page_id, created_at);

create table public.runs (
  id                uuid primary key default gen_random_uuid(),
  scan_id           uuid not null references public.scans (id) on delete cascade,
  idx               integer not null check (idx >= 0),
  status            text not null default 'queued'
                      check (status in ('queued', 'running', 'done', 'failed')),
  attempts          integer not null default 0 check (attempts >= 0 and attempts <= 2),
  claimed_at        timestamptz,
  error             text,
  fetch_time        timestamptz,
  lighthouse_version text,
  final_url         text,
  score             numeric check (score is null or (score >= 0 and score <= 100)),
  fcp_ms            numeric check (fcp_ms is null or fcp_ms >= 0),
  lcp_ms            numeric check (lcp_ms is null or lcp_ms >= 0),
  tbt_ms            numeric check (tbt_ms is null or tbt_ms >= 0),
  cls               numeric check (cls is null or cls >= 0),
  speed_index_ms    numeric check (speed_index_ms is null or speed_index_ms >= 0),
  raw               jsonb,
  unique (scan_id, idx)
);

create index runs_scan_status_idx on public.runs (scan_id, status, idx);

-- ---------------------------------------------------------------------------
-- Row Level Security (SPEC §3): enabled everywhere, no public policies.
-- The server uses the secret key (bypasses RLS); anon/authenticated get nothing.
-- ---------------------------------------------------------------------------

alter table public.reports enable row level security;
alter table public.pages   enable row level security;
alter table public.scans   enable row level security;
alter table public.runs    enable row level security;

revoke all on public.reports, public.pages, public.scans, public.runs from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Atomic claim (SPEC §4): claim one queued run, or reclaim a run stuck in
-- 'running' past the claim timeout. At most 2 attempts per run.
-- ---------------------------------------------------------------------------

create or replace function public.claim_next_run(
  p_scan_id uuid,
  p_claim_timeout_seconds integer default 120
)
returns public.runs
language plpgsql
as $$
declare
  v_run public.runs;
begin
  if p_claim_timeout_seconds is null
     or p_claim_timeout_seconds < 1
     or p_claim_timeout_seconds > 3600 then
    raise exception 'claim timeout must be between 1 and 3600 seconds';
  end if;

  select *
    into v_run
    from public.runs
   where scan_id = p_scan_id
     and attempts < 2
     and (
           status = 'queued'
           or (status = 'running'
               and claimed_at < now() - make_interval(secs => p_claim_timeout_seconds))
         )
   order by idx
   for update skip locked
   limit 1;

  if not found then
    return null;
  end if;

  update public.runs
     set status = 'running',
         attempts = attempts + 1,
         claimed_at = now(),
         error = null
   where id = v_run.id
  returning * into v_run;

  return v_run;
end;
$$;
