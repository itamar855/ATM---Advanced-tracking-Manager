-- ========================================
-- ATM - Advanced Tracking Manager ADS
-- Migration 033: events.updated_at e o status 'buffered'
-- ========================================
-- O código grava events.updated_at em todo evento (dedup-engine, fila CAPI, identidade)
-- e usa o status 'buffered' para os eventos do pixel que esperam dados do comprador.
-- Nenhuma migration criava os dois: no banco antigo foram feitos à mão. No banco novo
-- (rridx, desde 26/11) todo INSERT em events falhava, e o painel mostrava 0 eventos.
-- Pode rodar mais de uma vez.

ALTER TABLE public.events ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- Troca a regra de status por uma que aceita 'buffered'
DO $$
DECLARE c RECORD;
BEGIN
    FOR c IN
        SELECT conname FROM pg_constraint
        WHERE conrelid = 'public.events'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%status%'
    LOOP
        EXECUTE format('ALTER TABLE public.events DROP CONSTRAINT %I', c.conname);
    END LOOP;

    ALTER TABLE public.events
        ADD CONSTRAINT events_status_check
        CHECK (status IN ('pending', 'buffered', 'processing', 'sent', 'accepted', 'rejected', 'deduped', 'failed'))
        NOT VALID;
END $$;

CREATE INDEX IF NOT EXISTS idx_events_store_updated ON public.events(store_id, updated_at DESC);
