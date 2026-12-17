-- Politica de retencao: mantem o banco pequeno (Supabase Free = 0,5 GB).
-- Nunca apaga: orders, revenue_ledger, integrations, stores, eventos Purchase,
-- nem sessoes ligadas a um pedido. Roda todo dia as 05:30 UTC via pg_cron.

CREATE OR REPLACE FUNCTION public.atm_retention()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r jsonb := '{}'::jsonb;
  n bigint;
BEGIN
  -- Eventos que nao sao compra: 60 dias (event_attempts sai junto por CASCADE)
  DELETE FROM events
   WHERE created_at < now() - interval '60 days'
     AND lower(event_name) <> 'purchase';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('events', n);

  -- Sessoes vencidas ha mais de 30 dias e sem pedido ligado
  DELETE FROM sessions s
   WHERE s.expires_at < now() - interval '30 days'
     AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.session_id = s.id);
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('sessions', n);

  -- Toques de visitante (first/last click): 180 dias
  DELETE FROM visitor_touches WHERE created_at < now() - interval '180 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('visitor_touches', n);

  -- Notificacoes ja lidas: 30 dias
  DELETE FROM notifications WHERE read AND created_at < now() - interval '30 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('notifications', n);

  -- Logs e fotos de saude/desempenho: 90 dias
  DELETE FROM diagnostics WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('diagnostics', n);
  DELETE FROM meta_performance_logs WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('meta_performance_logs', n);
  DELETE FROM meta_entity_history WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('meta_entity_history', n);
  DELETE FROM meta_asset_health_snapshots WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('meta_asset_health_snapshots', n);
  DELETE FROM attribution_recovery_log WHERE created_at < now() - interval '90 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('attribution_recovery_log', n);

  -- Fotos de lucro por campanha: 180 dias
  DELETE FROM campaign_profit_snapshots WHERE created_at < now() - interval '180 days';
  GET DIAGNOSTICS n = ROW_COUNT; r := r || jsonb_build_object('campaign_profit_snapshots', n);

  RETURN r;
END;
$$;

-- So o banco (pg_cron / service role) pode chamar; ninguem pela API publica.
REVOKE ALL ON FUNCTION public.atm_retention() FROM PUBLIC, anon, authenticated;

CREATE EXTENSION IF NOT EXISTS pg_cron;

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'atm-retention';
SELECT cron.schedule('atm-retention', '30 5 * * *', $$SELECT public.atm_retention()$$);
