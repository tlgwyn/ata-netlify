/*
  # Add user_id columns to link auth users

  1. Changes
    - Add user_id column to drivers table
    - Add user_id column to clients table
    - Add foreign key constraints to auth.users
    - Add unique constraints to ensure one user per driver/client
  
  2. Security
    - Maintains existing RLS policies
*/

-- Add user_id to drivers table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'drivers' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE drivers ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add user_id to clients table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'clients' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE clients ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add unique constraint to drivers
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'drivers_user_id_unique'
  ) THEN
    ALTER TABLE drivers ADD CONSTRAINT drivers_user_id_unique UNIQUE (user_id);
  END IF;
END $$;

-- Add unique constraint to clients
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'clients_user_id_unique'
  ) THEN
    ALTER TABLE clients ADD CONSTRAINT clients_user_id_unique UNIQUE (user_id);
  END IF;
END $$;
