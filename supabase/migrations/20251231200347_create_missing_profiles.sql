/*
  # Create Missing Profiles

  ## Overview
  Creates profiles for existing auth users to link them to their roles and reference data.

  ## Profiles Created
  - Admin profile (no reference_id)
  - Driver profiles (linked to drivers table)
  - Client profiles (linked to clients table)

  ## Important Notes
  - Uses the actual auth.users IDs that were already created
  - Links drivers and clients via reference_id to their respective tables
*/

-- Get the actual user IDs and create profiles
INSERT INTO profiles (id, role, reference_id)
SELECT 
  u.id,
  CASE
    WHEN u.email = 'admin@atatransport.com' THEN 'admin'
    WHEN u.email IN ('mike.w@email.com', 'sarah.b@email.com', 'tom.g@email.com') THEN 'driver'
    WHEN u.email IN ('john.smith@email.com', 'mary.j@email.com') THEN 'client'
  END,
  CASE
    WHEN u.email = 'mike.w@email.com' THEN '44444444-4444-4444-4444-444444444444'::uuid
    WHEN u.email = 'sarah.b@email.com' THEN '55555555-5555-5555-5555-555555555555'::uuid
    WHEN u.email = 'tom.g@email.com' THEN '66666666-6666-6666-6666-666666666666'::uuid
    WHEN u.email = 'john.smith@email.com' THEN '11111111-1111-1111-1111-111111111111'::uuid
    WHEN u.email = 'mary.j@email.com' THEN '22222222-2222-2222-2222-222222222222'::uuid
    ELSE NULL
  END
FROM auth.users u
WHERE u.email IN (
  'admin@atatransport.com',
  'mike.w@email.com',
  'sarah.b@email.com',
  'tom.g@email.com',
  'john.smith@email.com',
  'mary.j@email.com'
)
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  reference_id = EXCLUDED.reference_id;