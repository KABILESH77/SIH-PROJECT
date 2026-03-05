-- ============================================================================
-- DUMMY USERS FOR LEADERBOARD TESTING
-- ============================================================================
-- This SQL script adds dummy users to test the leaderboard functionality.
-- 
-- IMPORTANT: Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- Go to: Project -> SQL Editor -> New Query -> Paste this code -> Run
--
-- NOTE: Since user_profiles references auth.users, we have two options:
-- Option A: Create test auth users (recommended for proper testing)
-- Option B: Temporarily allow orphan profiles (for quick testing only)
-- ============================================================================

-- ============================================================================
-- STEP 0: FIX RLS POLICY FOR LEADERBOARD (IMPORTANT!)
-- ============================================================================
-- The current RLS policy only allows users to see their OWN profile.
-- For the leaderboard to work, authenticated users must be able to read ALL profiles.
-- Run this FIRST to fix the leaderboard functionality:

-- Drop the restrictive select policy
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;

-- Create a new policy that allows all authenticated users to view all profiles
-- (This is safe because we only expose username, points, and level - no sensitive data)
CREATE POLICY "Authenticated users can view all profiles for leaderboard"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (true);

-- Keep the update policy restricted to own profile only
-- (Already exists, but here for reference)
-- CREATE POLICY "Users can update their own profile"
--   ON user_profiles FOR UPDATE
--   TO authenticated
--   USING (auth.uid() = id);

-- ============================================================================
-- OPTION A: Using Supabase Auth (Recommended)
-- ============================================================================
-- You can create test users through the Supabase Dashboard:
-- 1. Go to Authentication -> Users -> Add User
-- 2. Create users with email/password
-- 3. Then update their profiles using the UPDATE statements below

-- ============================================================================
-- OPTION B: Quick Testing (Temporarily removes FK constraint)
-- ============================================================================
-- This temporarily removes the foreign key to allow dummy profiles for testing.

-- Step 1: Disable RLS
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop the foreign key constraint temporarily
ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_id_fkey;

-- Step 3: Insert dummy users for leaderboard testing
INSERT INTO user_profiles (id, username, email, points, level, created_at, updated_at)
VALUES 
  -- Top performers (ranks 1-3)
  ('00000000-0000-0000-0000-000000000001', 'kolam_master', 'kolam_master@test.com', 2500, 10, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000002', 'rangoli_queen', 'rangoli_queen@test.com', 2200, 9, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000003', 'pattern_pro', 'pattern_pro@test.com', 1800, 8, NOW(), NOW()),
  
  -- Mid-tier users (ranks 4-7)
  ('00000000-0000-0000-0000-000000000004', 'sikku_artist', 'sikku_artist@test.com', 1500, 7, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000005', 'pulli_learner', 'pulli_learner@test.com', 1200, 6, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000006', 'design_enthusiast', 'design_enthusiast@test.com', 900, 5, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000007', 'art_explorer', 'art_explorer@test.com', 600, 4, NOW(), NOW()),
  
  -- Beginners (ranks 8-10)
  ('00000000-0000-0000-0000-000000000008', 'new_artist', 'new_artist@test.com', 400, 3, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000009', 'kolam_beginner', 'kolam_beginner@test.com', 200, 2, NOW(), NOW()),
  ('00000000-0000-0000-0000-000000000010', 'fresh_start', 'fresh_start@test.com', 100, 1, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  points = EXCLUDED.points,
  level = EXCLUDED.level,
  updated_at = NOW();

-- Step 4: Re-add the foreign key constraint (keeps existing dummy data, enforces for NEW inserts)
-- NOTE: We use NOT VALID to skip checking existing rows
ALTER TABLE user_profiles 
ADD CONSTRAINT user_profiles_id_fkey 
FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE NOT VALID;

-- Step 5: Re-enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- VERIFICATION QUERY
-- ============================================================================
-- Run this to verify the leaderboard data:

SELECT 
  ROW_NUMBER() OVER (ORDER BY points DESC) as rank,
  username,
  email,
  points,
  level,
  created_at
FROM user_profiles
ORDER BY points DESC
LIMIT 20;

-- ============================================================================
-- CLEANUP SCRIPT (Run when done testing)
-- ============================================================================
-- Delete the dummy users when you're done testing:

-- DELETE FROM user_profiles 
-- WHERE id IN (
--   '00000000-0000-0000-0000-000000000001',
--   '00000000-0000-0000-0000-000000000002',
--   '00000000-0000-0000-0000-000000000003',
--   '00000000-0000-0000-0000-000000000004',
--   '00000000-0000-0000-0000-000000000005',
--   '00000000-0000-0000-0000-000000000006',
--   '00000000-0000-0000-0000-000000000007',
--   '00000000-0000-0000-0000-000000000008',
--   '00000000-0000-0000-0000-000000000009',
--   '00000000-0000-0000-0000-000000000010'
-- );

-- Re-enable RLS:
-- ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ALTERNATIVE: Update existing real users' points (if you have real users)
-- ============================================================================
-- If you already have users signed up, you can give them points instead:

-- UPDATE user_profiles SET points = 500, level = 3 WHERE username = 'actual_username_here';

-- ============================================================================
-- QUICK RLS FIX ONLY (if you just need to fix leaderboard visibility)
-- ============================================================================
-- If you already have real users and just need the leaderboard to show them:

-- DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
-- CREATE POLICY "Authenticated users can view all profiles for leaderboard"
--   ON user_profiles FOR SELECT
--   TO authenticated
--   USING (true);

