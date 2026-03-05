# Friends Search Setup Guide

## Overview

The Find Friends feature allows users to search for other Kolamist users and send friend requests. This guide explains how the search functionality works and how to set it up.

## Architecture Flow

### 1. Frontend (React Component)

**File**: `src/components/ui/friends-leaderboard.tsx`

- **Search Input**: User types in the search box
- **Debounced Search**: 300ms delay before triggering search
- **Search Function**: Calls `supabaseFriends.searchUsers(query, 20)`
- **Results Display**: Shows matching users with Add Friend button

### 2. Supabase Service Layer

**File**: `src/services/supabase.ts`

```typescript
async searchUsers(searchQuery: string, limit: number = 20): Promise<SearchUserResult[]> {
  const { data, error } = await supabase.rpc('search_users', {
    search_query: searchQuery,
    limit_count: limit
  });

  if (error) throw error;
  return data || [];
}
```

### 3. Database (Supabase RPC Function)

**Function**: `search_users(search_query TEXT, limit_count INTEGER)`

The function:

- Searches `user_profiles` table by username or email (case-insensitive)
- Excludes the current user
- Excludes existing friends
- Excludes users with pending friend requests
- Returns results ordered by points (highest first)
- Limits results to specified count

## Setup Instructions

### Step 1: Deploy Database Schema

1. Open your Supabase Dashboard: https://supabase.com/dashboard
2. Navigate to **SQL Editor**
3. Create a **New Query**
4. Copy and paste the contents of `SUPABASE_FRIENDS_SCHEMA.sql`
5. Click **Run** to execute

This will create:

- `friend_requests` table
- `friendships` table
- `search_users()` function
- `get_pending_friend_requests()` function
- `get_sent_friend_requests()` function
- `accept_friend_request()` function
- `get_user_friends()` function
- `check_friendship_status()` function
- All necessary RLS policies and indexes

### Step 2: Ensure User Profiles Exist

The search requires the `user_profiles` table with these columns:

- `id` (UUID, references auth.users)
- `username` (TEXT)
- `email` (TEXT)
- `points` (INTEGER)
- `level` (INTEGER)

If you haven't set this up yet, refer to `SUPABASE_COURSES_SCHEMA.md`.

### Step 3: Configure Environment Variables

Make sure your `.env` file has:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Step 4: Test the Search

1. **Create Test Users**:

   - Go to Supabase Dashboard → Authentication → Users
   - Click "Add User" to create test accounts
   - Make sure each user has a profile in `user_profiles` table

2. **Test Search in Your App**:
   - Log in with one test user
   - Open the Friends & Leaderboard dialog
   - Navigate to "Find Friends" tab
   - Type a username or email in the search box
   - Verify that matching users appear (excluding yourself and existing friends)

## How Search Works

### Search Query Processing

1. **User Input**: User types "john" in search box
2. **Debounce**: Wait 300ms after typing stops
3. **Trigger Search**: Call `searchUsers('john', 20)`
4. **RPC Call**: Execute `search_users` function in Supabase
5. **Filter Logic**:
   ```sql
   WHERE
     -- Match username or email (case-insensitive)
     (username ILIKE '%john%' OR email ILIKE '%john%')
     -- Exclude current user
     AND id != auth.uid()
     -- Exclude existing friends
     AND NOT EXISTS (SELECT 1 FROM friendships ...)
     -- Exclude pending requests
     AND NOT EXISTS (SELECT 1 FROM friend_requests ...)
   ```
6. **Return Results**: Order by points DESC, limit to 20
7. **Display**: Show user cards with Add Friend button

### Security Features

- **RLS Policies**: Ensure users can only see appropriate data
- **SECURITY DEFINER**: Functions run with elevated privileges to check friendships
- **Authentication Required**: All searches require authenticated user
- **No Sensitive Data**: Only exposes username, email, points, level

## Troubleshooting

### No Search Results

**Issue**: Searching returns empty results

**Possible Causes**:

1. ✅ **Database Function Not Deployed**

   - Solution: Run `SUPABASE_FRIENDS_SCHEMA.sql` in SQL Editor

2. ✅ **No User Profiles in Database**

   - Solution: Create test users via Supabase Authentication
   - Ensure each user has a row in `user_profiles` table

3. ✅ **Searching for Yourself**

   - Solution: The function excludes current user by design

4. ✅ **All Users Are Already Friends**

   - Solution: Create new test users or remove friendships

5. ✅ **RLS Policies Blocking Access**
   - Solution: Verify RLS policies allow authenticated users to view profiles:
   ```sql
   CREATE POLICY "Authenticated users can view all profiles for leaderboard"
     ON user_profiles FOR SELECT
     TO authenticated
     USING (true);
   ```

### Search Not Triggering

**Issue**: Typing in search box doesn't trigger search

**Possible Causes**:

1. ✅ **React Component Not Mounted**

   - Check browser console for errors
   - Verify Find Friends tab is active

2. ✅ **Debounce Delay**

   - Wait 300ms after typing stops
   - Search triggers automatically

3. ✅ **Supabase Client Not Initialized**
   - Check environment variables are loaded
   - Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

### Error: "function search_users does not exist"

**Solution**:

1. Open Supabase Dashboard → SQL Editor
2. Run the `search_users` function creation script from `SUPABASE_FRIENDS_SCHEMA.sql`
3. Verify function exists in Database → Functions

### Error: "permission denied for function search_users"

**Solution**:

1. Function must use `SECURITY DEFINER`
2. Re-run function creation script with proper syntax:
   ```sql
   CREATE OR REPLACE FUNCTION search_users(...)
   RETURNS TABLE (...) AS $$
   ...
   $$ LANGUAGE plpgsql SECURITY DEFINER;
   ```

## Testing Checklist

- [ ] Database schema deployed (`SUPABASE_FRIENDS_SCHEMA.sql`)
- [ ] User profiles table exists with required columns
- [ ] RLS policies allow authenticated users to view profiles
- [ ] Environment variables configured (`.env`)
- [ ] At least 2 test users created in Supabase Auth
- [ ] Both test users have profiles in `user_profiles` table
- [ ] Can log in with test user
- [ ] Can open Friends & Leaderboard dialog
- [ ] Can navigate to Find Friends tab
- [ ] Search box is visible and functional
- [ ] Typing in search box triggers results after 300ms
- [ ] Search results show matching users
- [ ] Can click "Add Friend" button
- [ ] Friend request appears in receiver's pending requests

## API Reference

### Frontend Functions

```typescript
// Search for users
searchUsers(query: string): Promise<void>

// Send friend request
sendFriendRequest(user: SearchUserResult): Promise<void>

// Fetch friend requests
fetchFriendRequests(): Promise<void>

// Accept friend request
handleAcceptRequest(requestId: string): Promise<void>

// Reject friend request
handleRejectRequest(requestId: string): Promise<void>
```

### Supabase Functions

```typescript
// Search users
supabaseFriends.searchUsers(searchQuery: string, limit: number): Promise<SearchUserResult[]>

// Send friend request
supabaseFriends.sendFriendRequest(receiverId: string): Promise<FriendRequest>

// Get pending requests (received)
supabaseFriends.getPendingFriendRequests(): Promise<FriendRequestWithUser[]>

// Get sent requests
supabaseFriends.getSentFriendRequests(): Promise<SentFriendRequestWithUser[]>

// Accept request
supabaseFriends.acceptFriendRequest(requestId: string): Promise<void>

// Reject request
supabaseFriends.rejectFriendRequest(requestId: string): Promise<void>
```

### Database RPC Functions

```sql
-- Search users
SELECT * FROM search_users('query', 20);

-- Get pending friend requests
SELECT * FROM get_pending_friend_requests();

-- Get sent friend requests
SELECT * FROM get_sent_friend_requests();

-- Accept friend request
SELECT accept_friend_request('request-uuid');

-- Get user's friends
SELECT * FROM get_user_friends(NULL);

-- Check friendship status
SELECT check_friendship_status('other-user-uuid');
```

## Database Schema Overview

### Tables

1. **user_profiles**

   - Stores user information (username, email, points, level)
   - Referenced by all friend-related functions

2. **friend_requests**

   - Tracks friend request status
   - Columns: id, sender_id, receiver_id, status, created_at, updated_at
   - Status values: 'pending', 'accepted', 'rejected', 'cancelled'

3. **friendships**
   - Stores confirmed friendships
   - Columns: id, user_id_1, user_id_2, created_at
   - Uses canonical ordering (smaller UUID in user_id_1)

### Indexes

- `idx_friend_requests_sender` - Speed up sender queries
- `idx_friend_requests_receiver` - Speed up receiver queries
- `idx_friend_requests_status` - Speed up status filtering
- `idx_friendships_user1` - Speed up friendship lookups
- `idx_friendships_user2` - Speed up friendship lookups

## Performance Considerations

1. **Search Optimization**:

   - Uses ILIKE with wildcards (case-insensitive)
   - Limited to 20 results by default
   - Indexed on sender_id, receiver_id, status

2. **Debounce Strategy**:

   - 300ms delay prevents excessive API calls
   - Cancels previous searches when typing continues

3. **Caching**:
   - Friend requests loaded once when dialog opens
   - Refetches after accepting/rejecting requests

## Future Enhancements

- [ ] Add pagination for search results
- [ ] Implement friend suggestions based on mutual friends
- [ ] Add profile pictures/avatars to search results
- [ ] Real-time notifications for friend requests
- [ ] Block/unblock users functionality
- [ ] Friend request expiration after X days
- [ ] Search by location or interests
- [ ] Friendship statistics (mutual friends, etc.)

## Related Files

- `src/components/ui/friends-leaderboard.tsx` - Main React component
- `src/services/supabase.ts` - Supabase service layer
- `SUPABASE_FRIENDS_SCHEMA.sql` - Database schema
- `SUPABASE_COURSES_SCHEMA.md` - User profiles setup
- `DUMMY_USERS_LEADERBOARD.sql` - Test data generation

## Support

If you encounter issues:

1. Check browser console for errors
2. Verify Supabase dashboard for function execution logs
3. Test RPC functions directly in SQL Editor
4. Ensure RLS policies are correctly configured
5. Confirm environment variables are loaded

For additional help, refer to:

- Supabase Documentation: https://supabase.com/docs
- React Documentation: https://react.dev
