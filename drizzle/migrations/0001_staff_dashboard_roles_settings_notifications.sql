CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users can read their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can read all roles" ON public.user_roles
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.staff_invites (
  email text PRIMARY KEY CHECK (email = lower(email) AND position('@' in email) > 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  invited_by uuid
);
GRANT SELECT ON public.staff_invites TO authenticated;
GRANT ALL ON public.staff_invites TO service_role;
ALTER TABLE public.staff_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read staff invites" ON public.staff_invites
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Orders: admin access, status rules, duplicate guard
ALTER TABLE public.orders
  ADD COLUMN status_reason text,
  ADD COLUMN status_updated_at timestamptz,
  ADD COLUMN client_token uuid UNIQUE,
  ADD CONSTRAINT orders_status_check CHECK (status IN ('new','accepted','preparing','ready','completed','rejected'));
GRANT SELECT, UPDATE ON public.orders TO authenticated;
CREATE POLICY "Admins can read orders" ON public.orders
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update orders" ON public.orders
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.reservation_requests
  ADD COLUMN status_updated_at timestamptz,
  ADD CONSTRAINT reservation_requests_status_check CHECK (status IN ('pending','accepted','declined'));
GRANT SELECT, UPDATE ON public.reservation_requests TO authenticated;
CREATE POLICY "Admins can read reservation requests" ON public.reservation_requests
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update reservation requests" ON public.reservation_requests
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.enquiries
  ADD COLUMN status_updated_at timestamptz,
  ADD CONSTRAINT enquiries_status_check CHECK (status IN ('new','read','handled'));
CREATE INDEX enquiries_status_idx ON public.enquiries (status);
GRANT SELECT, UPDATE ON public.enquiries TO authenticated;
CREATE POLICY "Admins can read enquiries" ON public.enquiries
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update enquiries" ON public.enquiries
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Restaurant settings: one row; empty fields fall back to the built-in demonstration values
CREATE TABLE public.restaurant_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name text,
  contact_email text,
  contact_phone text,
  address_lines text[],
  hours jsonb,
  delivery_info text,
  collection_info text,
  notification_email text,
  whatsapp_number text
);
INSERT INTO public.restaurant_settings (id) VALUES (true);
GRANT SELECT (id, updated_at, name, contact_email, contact_phone, address_lines, hours, delivery_info, collection_info) ON public.restaurant_settings TO anon;
GRANT SELECT, UPDATE ON public.restaurant_settings TO authenticated;
GRANT ALL ON public.restaurant_settings TO service_role;
ALTER TABLE public.restaurant_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read public restaurant details" ON public.restaurant_settings
  FOR SELECT TO anon USING (true);
CREATE POLICY "Admins can read restaurant settings" ON public.restaurant_settings
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update restaurant settings" ON public.restaurant_settings
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Notification record: one row per order event, channel and audience, so nothing is sent twice
CREATE TABLE public.notification_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  event text NOT NULL CHECK (event IN ('order_placed','order_accepted','order_rejected','order_ready')),
  channel text NOT NULL CHECK (channel IN ('email','whatsapp')),
  audience text NOT NULL CHECK (audience IN ('restaurant','customer')),
  recipient text NOT NULL DEFAULT '',
  outcome text NOT NULL CHECK (outcome IN ('sent','failed','suppressed','not_configured')),
  detail text NOT NULL DEFAULT '',
  UNIQUE (order_id, event, channel, audience)
);
CREATE INDEX notification_log_order_idx ON public.notification_log (order_id);
GRANT SELECT ON public.notification_log TO authenticated;
GRANT ALL ON public.notification_log TO service_role;
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read the notification record" ON public.notification_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));