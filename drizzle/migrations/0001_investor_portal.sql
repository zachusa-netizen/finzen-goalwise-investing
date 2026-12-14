CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile or admin can read" ON public.profiles FOR SELECT TO authenticated
  USING (id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Insert own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = (select auth.uid()));
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE TABLE public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  target_amount numeric NOT NULL CHECK (target_amount > 0),
  target_date date NOT NULL,
  saved_amount numeric NOT NULL DEFAULT 0 CHECK (saved_amount >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX goals_user_idx ON public.goals (user_id, target_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT ALL ON public.goals TO service_role;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own goals" ON public.goals FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Add own goals" ON public.goals FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Edit own goals" ON public.goals FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Delete own goals" ON public.goals FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.net_worth_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('asset', 'liability')),
  label text NOT NULL,
  amount numeric NOT NULL CHECK (amount >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX net_worth_items_user_idx ON public.net_worth_items (user_id, created_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.net_worth_items TO authenticated;
GRANT ALL ON public.net_worth_items TO service_role;
ALTER TABLE public.net_worth_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own items" ON public.net_worth_items FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Add own items" ON public.net_worth_items FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Edit own items" ON public.net_worth_items FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Delete own items" ON public.net_worth_items FOR DELETE TO authenticated USING (user_id = (select auth.uid()));