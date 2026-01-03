/*
  # Fix All RLS Policies

  ## Overview
  Updates all policies that had infinite recursion issues to use the helper function.

  ## Changes
  Updates policies for:
  - Clients table
  - Drivers table  
  - Rides table
  - Recurring schedules table

  All admin checks now use current_user_role() function instead of querying profiles directly.

  ## Security
  - Maintains all security restrictions
  - Fixes infinite recursion in policy checks
  - Uses security definer function for role checking
*/

-- Clients policies
DROP POLICY IF EXISTS "Admins can read all clients" ON clients;
DROP POLICY IF EXISTS "Clients can read own info" ON clients;
DROP POLICY IF EXISTS "Drivers can read client info for assigned rides" ON clients;
DROP POLICY IF EXISTS "Admins can insert clients" ON clients;
DROP POLICY IF EXISTS "Admins can update clients" ON clients;
DROP POLICY IF EXISTS "Admins can delete clients" ON clients;

CREATE POLICY "Admins can read all clients"
  ON clients FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

CREATE POLICY "Clients can read own info"
  ON clients FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'client'
      AND profiles.reference_id = clients.id
    )
  );

CREATE POLICY "Drivers can read client info for assigned rides"
  ON clients FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      JOIN rides r ON r.client_id = clients.id
      WHERE p.id = auth.uid()
      AND p.role = 'driver'
      AND r.driver_id = p.reference_id
    )
  );

CREATE POLICY "Admins can insert clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can update clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can delete clients"
  ON clients FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');

-- Drivers policies
DROP POLICY IF EXISTS "Authenticated users can read all drivers" ON drivers;
DROP POLICY IF EXISTS "Admins can insert drivers" ON drivers;
DROP POLICY IF EXISTS "Admins can update drivers" ON drivers;
DROP POLICY IF EXISTS "Admins can delete drivers" ON drivers;

CREATE POLICY "Authenticated users can read all drivers"
  ON drivers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert drivers"
  ON drivers FOR INSERT
  TO authenticated
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can update drivers"
  ON drivers FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can delete drivers"
  ON drivers FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');

-- Rides policies
DROP POLICY IF EXISTS "Admins can read all rides" ON rides;
DROP POLICY IF EXISTS "Clients can read own rides" ON rides;
DROP POLICY IF EXISTS "Drivers can read assigned rides" ON rides;
DROP POLICY IF EXISTS "Admins can insert rides" ON rides;
DROP POLICY IF EXISTS "Admins can update rides" ON rides;
DROP POLICY IF EXISTS "Drivers can update assigned rides" ON rides;
DROP POLICY IF EXISTS "Admins can delete rides" ON rides;

CREATE POLICY "Admins can read all rides"
  ON rides FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

CREATE POLICY "Clients can read own rides"
  ON rides FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'client'
      AND profiles.reference_id = rides.client_id
    )
  );

CREATE POLICY "Drivers can read assigned rides"
  ON rides FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.reference_id = rides.driver_id
    )
  );

CREATE POLICY "Admins can insert rides"
  ON rides FOR INSERT
  TO authenticated
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can update rides"
  ON rides FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Drivers can update assigned rides"
  ON rides FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.reference_id = rides.driver_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.reference_id = rides.driver_id
    )
  );

CREATE POLICY "Admins can delete rides"
  ON rides FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');

-- Recurring schedules policies
DROP POLICY IF EXISTS "Admins can read all recurring schedules" ON recurring_schedules;
DROP POLICY IF EXISTS "Clients can read own recurring schedules" ON recurring_schedules;
DROP POLICY IF EXISTS "Drivers can read assigned recurring schedules" ON recurring_schedules;
DROP POLICY IF EXISTS "Admins can insert recurring schedules" ON recurring_schedules;
DROP POLICY IF EXISTS "Admins can update recurring schedules" ON recurring_schedules;
DROP POLICY IF EXISTS "Admins can delete recurring schedules" ON recurring_schedules;

CREATE POLICY "Admins can read all recurring schedules"
  ON recurring_schedules FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

CREATE POLICY "Clients can read own recurring schedules"
  ON recurring_schedules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'client'
      AND profiles.reference_id = recurring_schedules.client_id
    )
  );

CREATE POLICY "Drivers can read assigned recurring schedules"
  ON recurring_schedules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
      AND profiles.reference_id = recurring_schedules.driver_id
    )
  );

CREATE POLICY "Admins can insert recurring schedules"
  ON recurring_schedules FOR INSERT
  TO authenticated
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can update recurring schedules"
  ON recurring_schedules FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "Admins can delete recurring schedules"
  ON recurring_schedules FOR DELETE
  TO authenticated
  USING (public.current_user_role() = 'admin');