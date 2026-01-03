# Setup Instructions for All the Above Transportation System

## Database Setup

The database has been configured with all necessary tables, relationships, and security policies. Sample data has been added including:

- 3 sample clients
- 3 sample drivers
- 5 sample rides
- 1 recurring schedule

## Creating User Accounts

To use the system, you need to create user accounts in Supabase.

### Option A: Manual Setup (Advanced)
Follow the detailed steps for each user type below.

### Option B: Easy Setup (Recommended)

1. Go to Supabase Dashboard > Authentication > Users
2. Click "Add User" and create these 6 users (set "Auto Confirm User" to Yes):
   - `admin@atatransport.com` - password: `admin123`
   - `mike.w@email.com` - password: `driver123`
   - `sarah.b@email.com` - password: `driver123`
   - `tom.g@email.com` - password: `driver123`
   - `john.smith@email.com` - password: `client123`
   - `mary.j@email.com` - password: `client123`

3. Go to SQL Editor
4. Open the file `EASY_SETUP.sql` from your project
5. Copy the entire contents and paste into SQL Editor
6. Click "Run" - Done!

---

### Manual Setup Details (Option A)

#### 1. Create Admin Account

1. Go to your Supabase Dashboard
2. Navigate to Authentication > Users
3. Click "Add User"
4. Create a user with:
   - Email: `admin@atatransport.com`
   - Password: `admin123` (change this in production!)
   - Auto Confirm User: Yes

5. After creating the user, copy the User ID (UUID)
6. Go to SQL Editor and run this query (replace `USER_ID` with the actual UUID):

```sql
INSERT INTO profiles (id, role, reference_id)
VALUES ('USER_ID', 'admin', NULL);
```

#### 2. Create Driver Accounts

For each driver in the system, create an account:

**Driver 1 (Mike Wilson):**
1. Create user with email: `mike.w@email.com` and password: `driver123`
2. Copy the User ID
3. Run this query:

```sql
INSERT INTO profiles (id, role, reference_id)
VALUES ('USER_ID', 'driver', '44444444-4444-4444-4444-444444444444');
```

**Driver 2 (Sarah Brown):**
1. Create user with email: `sarah.b@email.com` and password: `driver123`
2. Copy the User ID
3. Run this query:

```sql
INSERT INTO profiles (id, role, reference_id)
VALUES ('USER_ID', 'driver', '55555555-5555-5555-5555-555555555555');
```

**Driver 3 (Tom Garcia):**
1. Create user with email: `tom.g@email.com` and password: `driver123`
2. Copy the User ID
3. Run this query:

```sql
INSERT INTO profiles (id, role, reference_id)
VALUES ('USER_ID', 'driver', '66666666-6666-6666-6666-666666666666');
```

#### 3. Create Client Accounts

**Client 1 (John Smith):**
1. Create user with email: `john.smith@email.com` and password: `client123`
2. Copy the User ID
3. Run this query:

```sql
INSERT INTO profiles (id, role, reference_id)
VALUES ('USER_ID', 'client', '11111111-1111-1111-1111-111111111111');
```

**Client 2 (Mary Johnson):**
1. Create user with email: `mary.j@email.com` and password: `client123`
2. Copy the User ID
3. Run this query:

```sql
INSERT INTO profiles (id, role, reference_id)
VALUES ('USER_ID', 'client', '22222222-2222-2222-2222-222222222222');
```

## Verification

After creating the accounts, test the login:

1. Open the application
2. Try logging in with the admin account: `admin@atatransport.com` / `admin123`
3. You should see the admin dashboard with sample data
4. Test driver and client accounts similarly

## Next Steps

1. **Security:** Change all default passwords immediately
2. **Data Import:** Replace sample data with your actual clients, drivers, and rides
3. **User Training:** Use the USER_GUIDE.html to train your team
4. **Customize:** Adjust any fields or workflows to match your specific needs

## Real-Time Features

The system includes real-time synchronization:

- When a driver updates a ride status, all connected users see the change instantly
- Admin changes are immediately visible to drivers and clients
- No page refresh needed

## Presentation Materials

Use the included PRESENTATION.html file for client demonstrations or team training.

## Support

For any issues during setup, please contact support or consult the troubleshooting section in the user guide.
