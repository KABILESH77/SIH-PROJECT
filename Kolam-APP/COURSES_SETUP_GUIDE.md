# Courses System Setup Guide

## Overview

This guide will help you set up the complete courses system with YouTube video integration, progress tracking, points system, and leaderboard.

## Features Implemented

✅ **Supabase Database Tables**
- `courses` - Stores course information and YouTube video URLs
- `user_course_progress` - Tracks user completion status per course
- `user_profiles` - Stores user points and level information

✅ **Points & Leveling System**
- 100 points awarded per completed course
- 2 completed courses = 1 level up
- Points tracked in Supabase `user_profiles` table
- Level calculated automatically: `level = (completed_courses / 2) + 1`

✅ **Courses Page Features**
- Embedded YouTube videos for each course
- Course title and description display
- Completion checkbox for each course
- Real-time stats: Total Courses, Completed, Points, Level
- Course completion tracking per user

✅ **Dashboard Integration**
- Updated to fetch points and level from Supabase
- Shows course completion progress
- Level progress bar based on completed courses (not points)
- Stats display updated with course-based metrics

✅ **Leaderboard Integration**
- Fetches user rankings from Supabase based on points
- Merges with backend data for complete user info
- Auto-refreshes when courses are completed
- Sorted by total points (descending)

## Step-by-Step Setup Instructions

### Step 1: Set Up Supabase Tables

1. **Go to Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard
   - Select your project (URL: `wsdlgcfdfaapfjmtqqba.supabase.co`)

2. **Open SQL Editor**
   - Click "SQL Editor" from the left sidebar
   - Click "New Query"

3. **Create Tables** (Copy and paste each SQL block separately)

   **A. Create `courses` table:**
   ```sql
   CREATE TABLE courses (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     video_url TEXT NOT NULL,
     youtube_video_id TEXT NOT NULL,
     title TEXT NOT NULL,
     description TEXT,
     order_index INTEGER NOT NULL DEFAULT 0,
     points INTEGER NOT NULL DEFAULT 100,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

   **B. Create `user_course_progress` table:**
   ```sql
   CREATE TABLE user_course_progress (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
     course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
     completed BOOLEAN NOT NULL DEFAULT false,
     completed_at TIMESTAMP WITH TIME ZONE,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     UNIQUE(user_id, course_id)
   );
   ```

   **C. Create `user_profiles` table:**
   ```sql
   CREATE TABLE user_profiles (
     id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
     username TEXT,
     email TEXT,
     points INTEGER NOT NULL DEFAULT 0,
     level INTEGER NOT NULL DEFAULT 1,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

4. **Enable Row Level Security (RLS)**

   ```sql
   -- Enable RLS on all tables
   ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
   ALTER TABLE user_course_progress ENABLE ROW LEVEL SECURITY;
   ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

   -- Courses: Allow public read access
   CREATE POLICY "Allow public read access to courses"
     ON courses FOR SELECT
     TO authenticated, anon
     USING (true);

   -- User Course Progress: Users can view/modify their own progress
   CREATE POLICY "Users can view their own course progress"
     ON user_course_progress FOR SELECT
     TO authenticated
     USING (auth.uid() = user_id);

   CREATE POLICY "Users can insert their own course progress"
     ON user_course_progress FOR INSERT
     TO authenticated
     WITH CHECK (auth.uid() = user_id);

   CREATE POLICY "Users can update their own course progress"
     ON user_course_progress FOR UPDATE
     TO authenticated
     USING (auth.uid() = user_id);

   -- User Profiles: Users can view/update their own profile
   CREATE POLICY "Users can view their own profile"
     ON user_profiles FOR SELECT
     TO authenticated
     USING (auth.uid() = id);

   CREATE POLICY "Users can update their own profile"
     ON user_profiles FOR UPDATE
     TO authenticated
     USING (auth.uid() = id);

   CREATE POLICY "Users can insert their own profile"
     ON user_profiles FOR INSERT
     TO authenticated
     WITH CHECK (auth.uid() = id);
   ```

5. **Insert Course Data**

   ```sql
   INSERT INTO courses (video_url, youtube_video_id, title, description, order_index, points) VALUES
     ('https://www.youtube.com/watch?v=E_9FtRvGcs0', 'E_9FtRvGcs0', 'Introduction to Kolam Art', 'Learn the fundamentals of traditional Kolam art and its cultural significance.', 1, 100),
     ('https://www.youtube.com/watch?v=5oWLNzx9IAk', '5oWLNzx9IAk', 'Basic Kolam Patterns', 'Master basic Kolam patterns and techniques for beginners.', 2, 100),
     ('https://www.youtube.com/watch?v=lO8sUTl1RVY', 'lO8sUTl1RVY', 'Pulli Kolam Techniques', 'Explore Pulli Kolam dot-based patterns and symmetry principles.', 3, 100),
     ('https://www.youtube.com/watch?v=T_SIfMYuVwg', 'T_SIfMYuVwg', 'Festival Kolam Designs', 'Create stunning Kolam designs for festivals and special occasions.', 4, 100),
     ('https://www.youtube.com/watch?v=z6sV6BCJDQY', 'z6sV6BCJDQY', 'Advanced Kolam Patterns', 'Dive into complex Kolam patterns and advanced drawing techniques.', 5, 100),
     ('https://www.youtube.com/watch?v=iO0iJw-mVfI', 'iO0iJw-mVfI', 'Kolam Mastery & Innovation', 'Master Kolam art and explore modern innovations in traditional designs.', 6, 100);
   ```

6. **Create Database Function for Course Completion**

   ```sql
   CREATE OR REPLACE FUNCTION complete_course(p_user_id UUID, p_course_id UUID)
   RETURNS JSON AS $$
   DECLARE
     v_points INTEGER;
     v_current_points INTEGER;
     v_new_level INTEGER;
     v_completed_count INTEGER;
     v_result JSON;
   BEGIN
     -- Get course points
     SELECT points INTO v_points FROM courses WHERE id = p_course_id;
     
     -- Mark course as completed
     INSERT INTO user_course_progress (user_id, course_id, completed, completed_at)
     VALUES (p_user_id, p_course_id, true, NOW())
     ON CONFLICT (user_id, course_id) 
     DO UPDATE SET completed = true, completed_at = NOW();
     
     -- Update user points
     UPDATE user_profiles 
     SET points = points + v_points
     WHERE id = p_user_id
     RETURNING points INTO v_current_points;
     
     -- If user profile doesn't exist, create it
     IF v_current_points IS NULL THEN
       INSERT INTO user_profiles (id, points, level)
       VALUES (p_user_id, v_points, 1)
       ON CONFLICT (id) DO NOTHING
       RETURNING points INTO v_current_points;
     END IF;
     
     -- Calculate new level (2 courses = 1 level, starting from level 1)
     SELECT COUNT(*) INTO v_completed_count 
     FROM user_course_progress 
     WHERE user_id = p_user_id AND completed = true;
     
     v_new_level := (v_completed_count / 2) + 1;
     
     -- Update user level
     UPDATE user_profiles 
     SET level = v_new_level
     WHERE id = p_user_id;
     
     -- Return result
     v_result := json_build_object(
       'success', true,
       'points_awarded', v_points,
       'total_points', COALESCE(v_current_points, v_points),
       'level', v_new_level,
       'completed_courses', v_completed_count
     );
     
     RETURN v_result;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;
   ```

7. **Create Auto-Update Triggers**

   ```sql
   -- Function to update the updated_at timestamp
   CREATE OR REPLACE FUNCTION update_updated_at_column()
   RETURNS TRIGGER AS $$
   BEGIN
     NEW.updated_at = NOW();
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql;

   -- Trigger for courses table
   CREATE TRIGGER update_courses_updated_at
     BEFORE UPDATE ON courses
     FOR EACH ROW
     EXECUTE FUNCTION update_updated_at_column();

   -- Trigger for user_course_progress table
   CREATE TRIGGER update_user_course_progress_updated_at
     BEFORE UPDATE ON user_course_progress
     FOR EACH ROW
     EXECUTE FUNCTION update_updated_at_column();

   -- Trigger for user_profiles table
   CREATE TRIGGER update_user_profiles_updated_at
     BEFORE UPDATE ON user_profiles
     FOR EACH ROW
     EXECUTE FUNCTION update_updated_at_column();
   ```

### Step 2: Verify Supabase Setup

1. **Check Tables**
   - Go to "Table Editor" in Supabase
   - Verify these tables exist:
     - `courses` (should have 6 rows)
     - `user_course_progress` (initially empty)
     - `user_profiles` (initially empty, will populate on user signup)

2. **Test Query**
   - In SQL Editor, run:
     ```sql
     SELECT * FROM courses ORDER BY order_index;
     ```
   - Should return 6 courses

### Step 3: Test the Application

1. **Start the Application**
   ```powershell
   npm run dev
   ```

2. **Sign Up / Sign In**
   - Create a new account or sign in to existing account
   - This will create a user profile in Supabase

3. **Navigate to Courses Page**
   - Click on "Courses" in the navigation menu
   - You should see 6 video courses displayed

4. **Complete a Course**
   - Watch a video (or skip to the end)
   - Check the "Mark as Complete" checkbox
   - You should see:
     - Toast notification: "🎉 Course completed! +100 points"
     - Stats updated: Total Points increased by 100
     - If you complete 2 courses, level increases to 2

5. **Check Dashboard**
   - Navigate to Dashboard
   - Your stats should show:
     - Updated points
     - Updated level
     - Course completion count
   - Level progress bar shows progress to next level

6. **Check Leaderboard**
   - Open the Leaderboard (Friends/Global)
   - You should appear in the rankings
   - Rankings sorted by total points

### Step 4: Verify Database Updates

1. **Check User Profile**
   ```sql
   SELECT * FROM user_profiles;
   ```
   - Should show your user with points and level

2. **Check Course Progress**
   ```sql
   SELECT 
     u.email,
     c.title,
     ucp.completed,
     ucp.completed_at
   FROM user_course_progress ucp
   JOIN auth.users u ON ucp.user_id = u.id
   JOIN courses c ON ucp.course_id = c.id
   ORDER BY ucp.completed_at DESC;
   ```
   - Shows all completed courses for all users

## How It Works

### Points System
1. User completes a course by checking the checkbox
2. Frontend calls `supabaseCourses.toggleCourseCompletion(courseId, true)`
3. Backend executes `complete_course` database function
4. Function:
   - Marks course as completed in `user_course_progress`
   - Adds 100 points to user's total in `user_profiles`
   - Calculates new level: `(completed_courses / 2) + 1`
   - Returns updated stats
5. Frontend displays success toast and refreshes stats

### Level System
- **Level 1**: 0-1 completed courses
- **Level 2**: 2-3 completed courses
- **Level 3**: 4-5 completed courses
- **Level 4**: 6+ completed courses
- Formula: `level = Math.floor(completed_courses / 2) + 1`

### Leaderboard
1. Fetches top 50 users from `user_profiles` ordered by points (descending)
2. Merges with backend data for additional user info
3. Auto-refreshes when:
   - User completes a course
   - `lessonCompleted` event is triggered
   - User manually refreshes

## Troubleshooting

### Issue: Courses not appearing
**Solution**: 
- Check Supabase SQL Editor and verify courses were inserted
- Check browser console for errors
- Verify `.env` file has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

### Issue: Can't complete courses (checkbox disabled)
**Solution**:
- Make sure you're signed in
- Check browser console for authentication errors
- Verify RLS policies are set up correctly in Supabase

### Issue: Points not updating
**Solution**:
- Check Supabase logs (under "Logs" section)
- Verify `complete_course` function exists
- Test function manually in SQL Editor:
  ```sql
  SELECT complete_course('your-user-id'::uuid, 'course-id'::uuid);
  ```

### Issue: Level not increasing
**Solution**:
- Level increases every 2 completed courses
- Check calculation in `user_profiles` table
- Verify `complete_course` function is updating level correctly

## Files Modified

1. **Supabase Service** (`src/services/supabase.ts`)
   - Added course types and interfaces
   - Added `supabaseCourses` object with methods:
     - `getAllCourses()` - Fetch courses with user progress
     - `getCourseById()` - Fetch single course
     - `toggleCourseCompletion()` - Mark course complete/incomplete
     - `getUserProfile()` - Get user points and level
     - `getLeaderboard()` - Get top users by points
     - `getCompletedCoursesCount()` - Get user's completed count

2. **Courses Page** (`src/components/pages/CoursesPage.tsx`)
   - Complete rewrite to use Supabase
   - Embedded YouTube videos using iframe
   - Completion checkbox for each course
   - Real-time stats display
   - Toast notifications on completion

3. **Dashboard** (`src/components/pages/UserDashboard.tsx`)
   - Updated to fetch from Supabase first, then backend
   - Level progress calculation based on courses (not points)
   - Listens for `lessonCompleted` event to refresh

4. **Leaderboard** (`src/components/ui/friends-leaderboard.tsx`)
   - Fetches from Supabase for course-based rankings
   - Merges with backend data
   - Auto-refreshes on course completion

## Database Schema Reference

### `courses` Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| video_url | TEXT | Full YouTube URL |
| youtube_video_id | TEXT | Video ID for embedding |
| title | TEXT | Course title |
| description | TEXT | Course description |
| order_index | INTEGER | Display order |
| points | INTEGER | Points awarded (default 100) |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### `user_course_progress` Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to auth.users |
| course_id | UUID | Foreign key to courses |
| completed | BOOLEAN | Completion status |
| completed_at | TIMESTAMP | Completion time |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### `user_profiles` Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key (same as auth.users.id) |
| username | TEXT | User's display name |
| email | TEXT | User's email |
| points | INTEGER | Total points earned |
| level | INTEGER | Current level |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

## Future Enhancements

- [ ] Add course categories/tags
- [ ] Add course prerequisites
- [ ] Track video watch time
- [ ] Add course ratings and reviews
- [ ] Add course certificates on completion
- [ ] Add course recommendations
- [ ] Add course search and filtering
- [ ] Add course progress percentage per video
- [ ] Add achievements for course milestones
- [ ] Add course analytics dashboard

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all SQL scripts were executed successfully
3. Check browser console for errors
4. Check Supabase logs for database errors
5. Ensure environment variables are set correctly in `.env`

---

**Setup Complete!** 🎉

You now have a fully functional courses system with YouTube video integration, progress tracking, points, levels, and leaderboard!
