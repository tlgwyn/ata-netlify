/*
  # Add Billing System

  This migration creates the complete billing infrastructure for the transportation management system.

  ## New Tables

  ### 1. pricing_rules
  Stores pricing configuration for automatic fare calculation
  - `id` (uuid, primary key)
  - `rule_name` (text) - Human-readable name like "Base Rate"
  - `rule_type` (text) - Type: "base", "per_mile", "per_minute", "wait_time", "wheelchair", "after_hours"
  - `amount` (numeric) - The cost amount
  - `is_active` (boolean) - Whether this rule is currently in use
  - `description` (text, nullable) - Notes about the rule
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. invoices
  Tracks invoices generated for clients
  - `id` (uuid, primary key)
  - `invoice_number` (text, unique) - Sequential invoice number like "INV-2024-001"
  - `client_id` (uuid) - Foreign key to clients table
  - `issue_date` (date) - When invoice was created
  - `due_date` (date) - Payment deadline
  - `subtotal` (numeric) - Sum of all line items
  - `tax` (numeric) - Tax amount
  - `total` (numeric) - Final amount due
  - `status` (text) - "draft", "sent", "paid", "overdue", "cancelled"
  - `notes` (text, nullable) - Additional information
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. invoice_items
  Individual line items on an invoice (rides)
  - `id` (uuid, primary key)
  - `invoice_id` (uuid) - Foreign key to invoices
  - `ride_id` (uuid) - Foreign key to rides
  - `description` (text) - Line item description
  - `amount` (numeric) - Line item cost
  - `created_at` (timestamptz)

  ### 4. payments
  Tracks payments received against invoices
  - `id` (uuid, primary key)
  - `invoice_id` (uuid) - Foreign key to invoices
  - `amount` (numeric) - Payment amount
  - `payment_date` (date) - When payment was received
  - `payment_method` (text) - "cash", "check", "credit_card", "bank_transfer", "insurance"
  - `reference_number` (text, nullable) - Check number, transaction ID, etc.
  - `notes` (text, nullable) - Additional payment information
  - `created_at` (timestamptz)

  ## Modified Tables

  ### rides
  - Added `price` (numeric, nullable) - Calculated fare for the ride
  - Added `distance_miles` (numeric, nullable) - Distance traveled
  - Added `duration_minutes` (integer, nullable) - Time taken

  ## Security
  - Enable RLS on all new tables
  - Admin users can manage all billing data
  - Drivers can view their own payment information
  - Clients can view their own invoices and payments
*/

-- Add price and metrics columns to rides table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'price'
  ) THEN
    ALTER TABLE rides ADD COLUMN price numeric(10,2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'distance_miles'
  ) THEN
    ALTER TABLE rides ADD COLUMN distance_miles numeric(10,2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'rides' AND column_name = 'duration_minutes'
  ) THEN
    ALTER TABLE rides ADD COLUMN duration_minutes integer;
  END IF;
END $$;

-- Create pricing_rules table
CREATE TABLE IF NOT EXISTS pricing_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name text NOT NULL,
  rule_type text NOT NULL CHECK (rule_type IN ('base', 'per_mile', 'per_minute', 'wait_time', 'wheelchair', 'after_hours')),
  amount numeric(10,2) NOT NULL,
  is_active boolean DEFAULT true,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text UNIQUE NOT NULL,
  client_id uuid NOT NULL REFERENCES clients(id),
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL,
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  tax numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create invoice_items table
CREATE TABLE IF NOT EXISTS invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  ride_id uuid REFERENCES rides(id),
  description text NOT NULL,
  amount numeric(10,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id),
  amount numeric(10,2) NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_method text NOT NULL CHECK (payment_method IN ('cash', 'check', 'credit_card', 'bank_transfer', 'insurance')),
  reference_number text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for pricing_rules
CREATE POLICY "Admins can manage pricing rules"
  ON pricing_rules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Drivers can view active pricing rules"
  ON pricing_rules FOR SELECT
  TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'driver'
    )
  );

-- RLS Policies for invoices
CREATE POLICY "Admins can manage all invoices"
  ON invoices FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Clients can view their own invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      JOIN clients ON clients.user_id = profiles.id
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'client'
      AND clients.id = invoices.client_id
    )
  );

-- RLS Policies for invoice_items
CREATE POLICY "Admins can manage all invoice items"
  ON invoice_items FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Clients can view their own invoice items"
  ON invoice_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      JOIN clients ON clients.user_id = profiles.id
      JOIN invoices ON invoices.client_id = clients.id
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'client'
      AND invoice_items.invoice_id = invoices.id
    )
  );

-- RLS Policies for payments
CREATE POLICY "Admins can manage all payments"
  ON payments FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Clients can view payments for their invoices"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      JOIN clients ON clients.user_id = profiles.id
      JOIN invoices ON invoices.client_id = clients.id
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'client'
      AND payments.invoice_id = invoices.id
    )
  );

-- Insert default pricing rules
INSERT INTO pricing_rules (rule_name, rule_type, amount, description)
VALUES
  ('Base Rate', 'base', 25.00, 'Standard base fare for all rides'),
  ('Per Mile Rate', 'per_mile', 2.50, 'Cost per mile traveled'),
  ('Wait Time (per 15 min)', 'wait_time', 10.00, 'Additional charge for wait time'),
  ('Wheelchair Accessible', 'wheelchair', 15.00, 'Additional fee for wheelchair-accessible vehicle'),
  ('After Hours (6pm-6am)', 'after_hours', 20.00, 'Additional fee for rides outside normal hours')
ON CONFLICT DO NOTHING;