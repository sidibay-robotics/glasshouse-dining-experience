CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'new',
  mode text NOT NULL CHECK (mode IN ('delivery','collection')),
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  address text,
  notes text NOT NULL DEFAULT '',
  items jsonb NOT NULL,
  currency text NOT NULL,
  subtotal_cents integer NOT NULL,
  delivery_fee_cents integer NOT NULL,
  tax_cents integer NOT NULL,
  total_cents integer NOT NULL
);
CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX orders_status_idx ON public.orders (status);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.reservation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'pending',
  requested_date date NOT NULL,
  requested_time text NOT NULL,
  guests integer NOT NULL CHECK (guests BETWEEN 1 AND 40),
  seating text NOT NULL DEFAULT 'No preference',
  special_requests text NOT NULL DEFAULT '',
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL
);
CREATE INDEX reservation_requests_date_idx ON public.reservation_requests (requested_date);
CREATE INDEX reservation_requests_status_idx ON public.reservation_requests (status);
GRANT ALL ON public.reservation_requests TO service_role;
ALTER TABLE public.reservation_requests ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'new',
  kind text NOT NULL CHECK (kind IN ('catering','private-event','general')),
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  event_date date,
  guests integer,
  message text NOT NULL
);
CREATE INDEX enquiries_created_at_idx ON public.enquiries (created_at DESC);
GRANT ALL ON public.enquiries TO service_role;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;