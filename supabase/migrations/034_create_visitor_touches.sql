-- ========================================
-- ATM - Migration 034: histórico de toques do visitante (first/last click)
-- Uma linha por toque distinto (origem/campanha/anúncio/fbclid). Só acrescenta; nunca sobrescreve.
-- ========================================

CREATE TABLE IF NOT EXISTS public.visitor_touches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
    track_id TEXT NOT NULL,
    fbp TEXT,
    fbc TEXT,
    fbclid TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_content TEXT,
    utm_term TEXT,
    touch_key TEXT NOT NULL,
    landing_page TEXT,
    event_source_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(store_id, track_id, touch_key)
);

ALTER TABLE public.visitor_touches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant can view own visitor touches"
    ON public.visitor_touches FOR SELECT
    USING (store_id IN (SELECT id FROM public.stores WHERE tenant_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_visitor_touches_track ON public.visitor_touches(store_id, track_id, created_at);
CREATE INDEX IF NOT EXISTS idx_visitor_touches_fbp ON public.visitor_touches(store_id, fbp) WHERE fbp IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_visitor_touches_created ON public.visitor_touches(created_at DESC);
