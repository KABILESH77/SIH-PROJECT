-- ============================================================================
-- SUPABASE FRIENDS & SEARCH SCHEMA
-- ============================================================================
-- This SQL script sets up the complete friends system including:
-- - Friend requests table
-- - Friendships table  
-- - Search users function
-- - Friend management functions
--
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- Go to: Project -> SQL Editor -> New Query -> Paste this code -> Run
-- ============================================================================

-- ============================================================================
-- STEP 1: CREATE FRIEND_REQUESTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS friend_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(sender_id, receiver_id)
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_friend_requests_sender ON friend_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver ON friend_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_status ON friend_requests(status);

-- Enable RLS
ALTER TABLE friend_requests ENABLE ROW LEVEL SECURITY;

-- Enable Realtime for friend_requests table (for notifications)
ALTER PUBLICATION supabase_realtime ADD TABLE friend_requests;

-- RLS Policies for friend_requests
CREATE POLICY "Users can view friend requests they sent or received"
  ON friend_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can insert friend requests they send"
  ON friend_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update friend requests they received"
  ON friend_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = receiver_id OR auth.uid() = sender_id);

-- ============================================================================
-- STEP 2: CREATE FRIENDSHIPS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id_1 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id_2 UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (user_id_1 < user_id_2),
  UNIQUE(user_id_1, user_id_2)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_friendships_user1 ON friendships(user_id_1);
CREATE INDEX IF NOT EXISTS idx_friendships_user2 ON friendships(user_id_2);

-- Enable RLS
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- RLS Policies for friendships
CREATE POLICY "Users can view their own friendships"
  ON friendships FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id_1 OR auth.uid() = user_id_2);

-- ============================================================================
-- STEP 3: CREATE SEARCH_USERS FUNCTION
-- ============================================================================
-- This function searches for users by username or email, excluding:
-- - The current user
-- - Users who are already friends
-- - Users with pending friend requests
CREATE OR REPLACE FUNCTION search_users(search_query TEXT, limit_count INTEGER DEFAULT 20)
RETURNS TABLE (
  id UUID,
  username TEXT,
  email TEXT,
  points INTEGER,
  level INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    up.id,
    up.username,
    up.email,
    up.points,
    up.level
  FROM user_profiles up
  WHERE 
    -- Search by username or email (case-insensitive)
    (up.username ILIKE '%' || search_query || '%' OR up.email ILIKE '%' || search_query || '%')
    -- Exclude current user
    AND up.id != auth.uid()
    -- Exclude existing friends
    AND NOT EXISTS (
      SELECT 1 FROM friendships f
      WHERE (f.user_id_1 = auth.uid() AND f.user_id_2 = up.id)
         OR (f.user_id_2 = auth.uid() AND f.user_id_1 = up.id)
    )
    -- Exclude users with pending friend requests (sent or received)
    AND NOT EXISTS (
      SELECT 1 FROM friend_requests fr
      WHERE fr.status = 'pending'
        AND ((fr.sender_id = auth.uid() AND fr.receiver_id = up.id)
         OR  (fr.receiver_id = auth.uid() AND fr.sender_id = up.id))
    )
  ORDER BY up.points DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 4: CREATE GET_PENDING_FRIEND_REQUESTS FUNCTION
-- ============================================================================
-- Returns friend requests received by the current user
CREATE OR REPLACE FUNCTION get_pending_friend_requests()
RETURNS TABLE (
  id UUID,
  sender_id UUID,
  sender_username TEXT,
  sender_email TEXT,
  sender_points INTEGER,
  sender_level INTEGER,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    fr.id,
    fr.sender_id,
    up.username AS sender_username,
    up.email AS sender_email,
    up.points AS sender_points,
    up.level AS sender_level,
    fr.created_at
  FROM friend_requests fr
  JOIN user_profiles up ON up.id = fr.sender_id
  WHERE fr.receiver_id = auth.uid()
    AND fr.status = 'pending'
  ORDER BY fr.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 5: CREATE GET_SENT_FRIEND_REQUESTS FUNCTION
-- ============================================================================
-- Returns friend requests sent by the current user
CREATE OR REPLACE FUNCTION get_sent_friend_requests()
RETURNS TABLE (
  id UUID,
  receiver_id UUID,
  receiver_username TEXT,
  receiver_email TEXT,
  receiver_points INTEGER,
  receiver_level INTEGER,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    fr.id,
    fr.receiver_id,
    up.username AS receiver_username,
    up.email AS receiver_email,
    up.points AS receiver_points,
    up.level AS receiver_level,
    fr.created_at
  FROM friend_requests fr
  JOIN user_profiles up ON up.id = fr.receiver_id
  WHERE fr.sender_id = auth.uid()
    AND fr.status = 'pending'
  ORDER BY fr.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 6: CREATE ACCEPT_FRIEND_REQUEST FUNCTION
-- ============================================================================
-- Accepts a friend request and creates a friendship
CREATE OR REPLACE FUNCTION accept_friend_request(request_id UUID)
RETURNS VOID AS $$
DECLARE
  v_sender_id UUID;
  v_receiver_id UUID;
  v_user1 UUID;
  v_user2 UUID;
BEGIN
  -- Get sender and receiver IDs
  SELECT sender_id, receiver_id INTO v_sender_id, v_receiver_id
  FROM friend_requests
  WHERE id = request_id AND receiver_id = auth.uid() AND status = 'pending';

  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION 'Friend request not found or already processed';
  END IF;

  -- Update request status
  UPDATE friend_requests
  SET status = 'accepted', updated_at = NOW()
  WHERE id = request_id;

  -- Create friendship (canonical ordering: smaller UUID first)
  IF v_sender_id < v_receiver_id THEN
    v_user1 := v_sender_id;
    v_user2 := v_receiver_id;
  ELSE
    v_user1 := v_receiver_id;
    v_user2 := v_sender_id;
  END IF;

  INSERT INTO friendships (user_id_1, user_id_2)
  VALUES (v_user1, v_user2)
  ON CONFLICT (user_id_1, user_id_2) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 7: CREATE GET_USER_FRIENDS FUNCTION
-- ============================================================================
-- Returns all friends of a user (or current user if no ID provided)
CREATE OR REPLACE FUNCTION get_user_friends(target_user_id UUID DEFAULT NULL)
RETURNS TABLE (
  id UUID,
  username TEXT,
  email TEXT,
  points INTEGER,
  level INTEGER,
  friend_since TIMESTAMP WITH TIME ZONE
) AS $$
DECLARE
  v_user_id UUID;
BEGIN
  v_user_id := COALESCE(target_user_id, auth.uid());

  RETURN QUERY
  SELECT 
    up.id,
    up.username,
    up.email,
    up.points,
    up.level,
    f.created_at AS friend_since
  FROM friendships f
  JOIN user_profiles up ON (
    CASE 
      WHEN f.user_id_1 = v_user_id THEN up.id = f.user_id_2
      WHEN f.user_id_2 = v_user_id THEN up.id = f.user_id_1
      ELSE FALSE
    END
  )
  WHERE f.user_id_1 = v_user_id OR f.user_id_2 = v_user_id
  ORDER BY f.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 8: CREATE CHECK_FRIENDSHIP_STATUS FUNCTION
-- ============================================================================
-- Checks the friendship status between current user and another user
CREATE OR REPLACE FUNCTION check_friendship_status(other_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_status TEXT;
BEGIN
  -- Check if already friends
  IF EXISTS (
    SELECT 1 FROM friendships
    WHERE (user_id_1 = auth.uid() AND user_id_2 = other_user_id)
       OR (user_id_2 = auth.uid() AND user_id_1 = other_user_id)
  ) THEN
    RETURN 'friends';
  END IF;

  -- Check if request sent by current user
  IF EXISTS (
    SELECT 1 FROM friend_requests
    WHERE sender_id = auth.uid() AND receiver_id = other_user_id AND status = 'pending'
  ) THEN
    RETURN 'request_sent';
  END IF;

  -- Check if request received by current user
  IF EXISTS (
    SELECT 1 FROM friend_requests
    WHERE sender_id = other_user_id AND receiver_id = auth.uid() AND status = 'pending'
  ) THEN
    RETURN 'request_received';
  END IF;

  RETURN 'none';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STEP 9: CREATE TRIGGER FOR AUTO-UPDATE TIMESTAMP
-- ============================================================================
CREATE TRIGGER update_friend_requests_updated_at
  BEFORE UPDATE ON friend_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================
-- Run these to verify everything is set up correctly:

-- 1. Test search_users function (replace 'test' with actual search)
-- SELECT * FROM search_users('test', 10);

-- 2. Check friend requests
-- SELECT * FROM get_pending_friend_requests();
-- SELECT * FROM get_sent_friend_requests();

-- 3. Check friends
-- SELECT * FROM get_user_friends(NULL);

-- 4. Check friendship status (replace UUID with actual user ID)
-- SELECT check_friendship_status('00000000-0000-0000-0000-000000000001');

-- ============================================================================
-- STEP 10: ENABLE REALTIME (IMPORTANT FOR NOTIFICATIONS!)
-- ============================================================================
-- After running this script, you MUST enable Realtime in the Supabase Dashboard:
-- 1. Go to Database -> Replication (left sidebar)
-- 2. Find the "friend_requests" table
-- 3. Toggle ON the "Realtime" switch
-- 4. This enables real-time notifications when friend requests are accepted/rejected

-- ============================================================================
-- NOTES
-- ============================================================================
-- 1. Make sure user_profiles table exists and has username, email, points, level columns
-- 2. All functions use SECURITY DEFINER to bypass RLS when needed
-- 3. Search excludes current user, existing friends, and pending requests
-- 4. Friendships use canonical ordering (smaller UUID always in user_id_1)
-- 5. Friend requests can be pending, accepted, rejected, or cancelled
-- 6. REALTIME NOTIFICATIONS: Enable Realtime for friend_requests table in Dashboard -> Database -> Replication
-- ============================================================================
