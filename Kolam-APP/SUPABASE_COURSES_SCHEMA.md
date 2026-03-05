# Supabase Courses Schema

## Tables to Create in Supabase

### 1. courses Table
Stores all course information including YouTube video URLs, titles, and descriptions.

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

-- Add RLS (Row Level Security) policies
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read courses
CREATE POLICY "Allow public read access to courses"
  ON courses FOR SELECT
  TO authenticated, anon
  USING (true);

-- Only admins can insert/update/delete courses (optional)
CREATE POLICY "Allow admin write access to courses"
  ON courses FOR ALL
  TO authenticated
  USING (auth.jwt() ->> 'role' = 'admin');
```

### 2. user_course_progress Table
Tracks individual user progress for each course (completion status).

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

-- Add RLS policies
ALTER TABLE user_course_progress ENABLE ROW LEVEL SECURITY;

-- Users can only read/write their own progress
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
```

### 3. user_profiles Table (Update existing or create new)
Stores user points and level information.

```sql
-- If you don't already have a user_profiles table, create it:
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT,
  email TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- If the table already exists, just add the columns if missing:
-- ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS points INTEGER NOT NULL DEFAULT 0;
-- ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS level INTEGER NOT NULL DEFAULT 1;
```

## Initial Course Data

```sql
-- Insert the 6 YouTube video courses
INSERT INTO courses (video_url, youtube_video_id, title, description, order_index, points) VALUES
  ('https://www.youtube.com/watch?v=E_9FtRvGcs0', 'E_9FtRvGcs0', 'Introduction to Kolam Art', 'Learn the fundamentals of traditional Kolam art and its cultural significance.', 1, 100),
  ('https://www.youtube.com/watch?v=5oWLNzx9IAk', '5oWLNzx9IAk', 'Basic Kolam Patterns', 'Master basic Kolam patterns and techniques for beginners.', 2, 100),
  ('https://www.youtube.com/watch?v=lO8sUTl1RVY', 'lO8sUTl1RVY', 'Pulli Kolam Techniques', 'Explore Pulli Kolam dot-based patterns and symmetry principles.', 3, 100),
  ('https://www.youtube.com/watch?v=T_SIfMYuVwg', 'T_SIfMYuVwg', 'Festival Kolam Designs', 'Create stunning Kolam designs for festivals and special occasions.', 4, 100),
  ('https://www.youtube.com/watch?v=z6sV6BCJDQY', 'z6sV6BCJDQY', 'Advanced Kolam Patterns', 'Dive into complex Kolam patterns and advanced drawing techniques.', 5, 100),
  ('https://www.youtube.com/watch?v=iO0iJw-mVfI', 'iO0iJw-mVfI', 'Kolam Mastery & Innovation', 'Master Kolam art and explore modern innovations in traditional designs.', 6, 100);
```

## Triggers for Auto-Update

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

-- Trigger for user_profiles table (if applicable)
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## Database Functions for Course Operations

```sql
-- Function to complete a course and award points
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
    'total_points', v_current_points,
    'level', v_new_level,
    'completed_courses', v_completed_count
  );
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Instructions for Setup

1. **Go to Supabase Dashboard**: Navigate to your project at https://supabase.com/dashboard
2. **SQL Editor**: Open the SQL Editor from the left sidebar
3. **Execute Scripts**: Copy and paste each SQL block above in order:
   - First create the tables
   - Then add RLS policies
   - Insert initial course data
   - Add triggers
   - Create the complete_course function
4. **Verify**: Check the Table Editor to ensure all tables were created successfully

## Notes

- The `youtube_video_id` is extracted from the URL (the part after `v=`)
- Each course awards 100 points on completion
- Level calculation: `level = (completed_courses / 2) + 1`
- Users start at level 1 with 0 points
- RLS policies ensure users can only modify their own data
