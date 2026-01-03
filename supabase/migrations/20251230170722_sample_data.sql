/*
  # Sample Data for Testing

  ## Overview
  Adds sample data for testing purposes including:
  - 3 sample clients
  - 3 sample drivers
  - Several sample rides for today and upcoming days
  - A recurring schedule

  ## Important Notes
  - These are demo records for testing
  - IDs are explicitly set for consistency
  - Data should be replaced with real data before production
*/

-- Insert sample clients
INSERT INTO clients (id, name, phone, email, address, notes, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'John Smith', '555-0101', 'john.smith@email.com', '123 Main St, Springfield', 'Prefers window seat', 'active'),
  ('22222222-2222-2222-2222-222222222222', 'Mary Johnson', '555-0102', 'mary.j@email.com', '456 Oak Ave, Springfield', 'Uses wheelchair', 'active'),
  ('33333333-3333-3333-3333-333333333333', 'Robert Davis', '555-0103', 'robert.d@email.com', '789 Pine Rd, Springfield', NULL, 'active')
ON CONFLICT (id) DO NOTHING;

-- Insert sample drivers
INSERT INTO drivers (id, name, phone, email, vehicle_type, license_plate, status) VALUES
  ('44444444-4444-4444-4444-444444444444', 'Mike Wilson', '555-0201', 'mike.w@email.com', 'Sedan', 'ABC123', 'active'),
  ('55555555-5555-5555-5555-555555555555', 'Sarah Brown', '555-0202', 'sarah.b@email.com', 'SUV', 'XYZ789', 'active'),
  ('66666666-6666-6666-6666-666666666666', 'Tom Garcia', '555-0203', 'tom.g@email.com', 'Van', 'DEF456', 'active')
ON CONFLICT (id) DO NOTHING;

-- Insert a sample recurring schedule (Monday, Wednesday, Friday at 9:00 AM)
INSERT INTO recurring_schedules (id, client_id, driver_id, pickup_address, dropoff_address, pickup_time, days_of_week, status, start_date, notes) VALUES
  ('77777777-7777-7777-7777-777777777777', '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '123 Main St, Springfield', 'Springfield Medical Center', '09:00', '[1, 3, 5]', 'active', CURRENT_DATE, 'Medical appointments')
ON CONFLICT (id) DO NOTHING;

-- Insert sample rides for today and next few days
INSERT INTO rides (id, client_id, driver_id, pickup_address, dropoff_address, pickup_time, date, status, notes) VALUES
  ('88888888-8888-8888-8888-888888888888', '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '123 Main St, Springfield', 'Springfield Medical Center', CURRENT_DATE + TIME '09:00', CURRENT_DATE, 'scheduled', 'Medical appointment'),
  ('99999999-9999-9999-9999-999999999999', '22222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', '456 Oak Ave, Springfield', 'Downtown Shopping Center', CURRENT_DATE + TIME '14:00', CURRENT_DATE, 'scheduled', 'Grocery shopping'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', NULL, '789 Pine Rd, Springfield', 'Springfield Airport', CURRENT_DATE + TIME '16:30', CURRENT_DATE, 'scheduled', NULL),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '123 Main St, Springfield', 'Springfield Medical Center', (CURRENT_DATE + 1) + TIME '09:00', CURRENT_DATE + 1, 'scheduled', 'Follow-up appointment'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', NULL, '456 Oak Ave, Springfield', 'City Library', (CURRENT_DATE + 2) + TIME '10:00', CURRENT_DATE + 2, 'scheduled', NULL)
ON CONFLICT (id) DO NOTHING;