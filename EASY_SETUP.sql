-- EASY SETUP SCRIPT
-- This script automatically creates profiles for all users after you've added them in Supabase

-- Step A: First, go to Supabase Dashboard > Authentication > Users and add these users:
--   1. admin@atatransport.com (password: admin123)
--   2. mike.w@email.com (password: driver123)
--   3. sarah.b@email.com (password: driver123)
--   4. tom.g@email.com (password: driver123)
--   5. john.smith@email.com (password: client123)
--   6. mary.j@email.com (password: client123)

-- Step B: Run this entire script in SQL Editor - it will automatically create all the profiles!

-- Create admin profile
INSERT INTO profiles (id, role, reference_id)
SELECT id, 'admin', NULL
FROM auth.users
WHERE email = 'admin@atatransport.com'
ON CONFLICT (id) DO NOTHING;

-- Create driver profiles
INSERT INTO profiles (id, role, reference_id)
SELECT id, 'driver', '44444444-4444-4444-4444-444444444444'
FROM auth.users
WHERE email = 'mike.w@email.com'
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, reference_id)
SELECT id, 'driver', '55555555-5555-5555-5555-555555555555'
FROM auth.users
WHERE email = 'sarah.b@email.com'
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, reference_id)
SELECT id, 'driver', '66666666-6666-6666-6666-666666666666'
FROM auth.users
WHERE email = 'tom.g@email.com'
ON CONFLICT (id) DO NOTHING;

-- Create client profiles
INSERT INTO profiles (id, role, reference_id)
SELECT id, 'client', '11111111-1111-1111-1111-111111111111'
FROM auth.users
WHERE email = 'john.smith@email.com'
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, role, reference_id)
SELECT id, 'client', '22222222-2222-2222-2222-222222222222'
FROM auth.users
WHERE email = 'mary.j@email.com'
ON CONFLICT (id) DO NOTHING;

-- Verify everything worked
SELECT
  p.role,
  u.email,
  CASE
    WHEN p.role = 'admin' THEN 'Admin User'
    WHEN p.role = 'driver' THEN d.name
    WHEN p.role = 'client' THEN c.name
  END as name
FROM profiles p
JOIN auth.users u ON u.id = p.id
LEFT JOIN drivers d ON d.id = p.reference_id
LEFT JOIN clients c ON c.id = p.reference_id
ORDER BY p.role, u.email;
