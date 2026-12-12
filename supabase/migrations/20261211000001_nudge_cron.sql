-- 🔒 The daily nudge: every 15 minutes, ask the send-nudges function to send what's due.
--
-- The function decides who is due (in each family's own time zone) and allows
-- one nudge per family per day (notifications_sent). This job only rings the bell.
--
-- Secrets are NOT in this file. They live in Supabase Vault, set once by hand:
--   project_url        e.g. https://<project>.supabase.co
--   nudge_cron_secret  the same value as the function's NUDGE_CRON_SECRET
-- Until both exist (e.g. on a local database), the job runs and does nothing.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'send-nudges',
  '*/15 * * * *',
  $job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/send-nudges',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-nudge-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'nudge_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  )
  where exists (select 1 from vault.decrypted_secrets where name = 'project_url')
    and exists (select 1 from vault.decrypted_secrets where name = 'nudge_cron_secret')
  $job$
);
