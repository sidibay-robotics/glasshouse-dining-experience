ALTER TABLE public.orders
  ADD COLUMN payment_method text NOT NULL DEFAULT 'on_receipt',
  ADD COLUMN payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN payment_provider text,
  ADD COLUMN payment_reference text,
  ADD COLUMN amount_paid_cents integer,
  ADD COLUMN paid_at timestamptz;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_method_check CHECK (payment_method IN ('online','on_receipt')),
  ADD CONSTRAINT orders_payment_status_check CHECK (payment_status IN ('unpaid','pending','paid','failed','cancelled','refunded'));

ALTER TABLE public.orders DROP CONSTRAINT orders_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check
  CHECK (status IN ('new','accepted','preparing','ready','dispatched','completed','rejected','cancelled'));

CREATE INDEX IF NOT EXISTS orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_payment_reference_idx ON public.orders (payment_reference);

-- Administrators may change status fields only; payment fields are server-only.
REVOKE UPDATE ON public.orders FROM authenticated;
GRANT UPDATE (status, status_reason, status_updated_at) ON public.orders TO authenticated;

CREATE TABLE public.payment_connections (
  provider text PRIMARY KEY,
  account_id text NOT NULL,
  country text,
  charges_enabled boolean NOT NULL DEFAULT false,
  details_submitted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_connections TO authenticated;
GRANT ALL ON public.payment_connections TO service_role;
ALTER TABLE public.payment_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read payment connections" ON public.payment_connections
  FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  provider text NOT NULL,
  provider_reference text NOT NULL,
  payment_intent text,
  amount_cents integer NOT NULL,
  currency text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','cancelled','refunded')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_reference)
);
CREATE INDEX payment_transactions_order_idx ON public.payment_transactions (order_id, created_at DESC);
GRANT SELECT ON public.payment_transactions TO authenticated;
GRANT ALL ON public.payment_transactions TO service_role;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read payment transactions" ON public.payment_transactions
  FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.payment_events (
  provider text NOT NULL,
  event_id text NOT NULL,
  type text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, event_id)
);
GRANT ALL ON public.payment_events TO service_role;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;