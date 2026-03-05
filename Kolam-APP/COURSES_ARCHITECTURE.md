# Courses System Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        KOLAM APP - COURSES SYSTEM                │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐
│      USER INTERFACE      │
├──────────────────────────┤
│                          │
│  ┌────────────────────┐  │
│  │  Courses Page      │  │
│  │  - Video Embeds    │  │
│  │  - Checkboxes      │  │
│  │  - Stats Display   │  │
│  └────────────────────┘  │
│           │              │
│           ▼              │
│  ┌────────────────────┐  │
│  │  Dashboard Page    │  │
│  │  - User Stats      │  │
│  │  - Level Progress  │  │
│  │  - Activities      │  │
│  └────────────────────┘  │
│           │              │
│           ▼              │
│  ┌────────────────────┐  │
│  │  Leaderboard       │  │
│  │  - Rankings        │  │
│  │  - Points Display  │  │
│  │  - Levels          │  │
│  └────────────────────┘  │
│                          │
└──────────────────────────┘
           │
           │ API Calls
           ▼
┌──────────────────────────┐
│   SUPABASE SERVICE       │
│   (supabase.ts)          │
├──────────────────────────┤
│                          │
│  supabaseCourses:        │
│  - getAllCourses()       │
│  - toggleCompletion()    │
│  - getUserProfile()      │
│  - getLeaderboard()      │
│  - getCompletedCount()   │
│                          │
│  supabaseAuth:           │
│  - getUser()             │
│  - signIn()              │
│  - signUp()              │
│                          │
└──────────────────────────┘
           │
           │ Database Queries
           ▼
┌──────────────────────────────────────────────┐
│           SUPABASE DATABASE                  │
├──────────────────────────────────────────────┤
│                                              │
│  ┌─────────────────────────────────────┐    │
│  │  courses                            │    │
│  │  ─────────────────────────────────  │    │
│  │  id, video_url, youtube_video_id,  │    │
│  │  title, description, order_index,   │    │
│  │  points (100), created_at           │    │
│  │                                     │    │
│  │  [6 YouTube video courses]          │    │
│  └─────────────────────────────────────┘    │
│                                              │
│  ┌─────────────────────────────────────┐    │
│  │  user_course_progress               │    │
│  │  ─────────────────────────────────  │    │
│  │  id, user_id, course_id,            │    │
│  │  completed (bool), completed_at     │    │
│  │                                     │    │
│  │  [Tracks each user's progress]      │    │
│  └─────────────────────────────────────┘    │
│                                              │
│  ┌─────────────────────────────────────┐    │
│  │  user_profiles                      │    │
│  │  ─────────────────────────────────  │    │
│  │  id, username, email,               │    │
│  │  points, level                      │    │
│  │                                     │    │
│  │  [User stats and rankings]          │    │
│  └─────────────────────────────────────┘    │
│                                              │
│  ┌─────────────────────────────────────┐    │
│  │  complete_course(user_id, course_id)│    │
│  │  ─────────────────────────────────  │    │
│  │  1. Mark course completed           │    │
│  │  2. Award 100 points                │    │
│  │  3. Calculate new level             │    │
│  │  4. Return updated stats            │    │
│  └─────────────────────────────────────┘    │
│                                              │
└──────────────────────────────────────────────┘
```

## Data Flow Diagram

```
USER ACTION: Check "Mark as Complete"
    │
    ▼
┌─────────────────────────────────────────────┐
│  CoursesPage.handleCourseCompletion()       │
│  - Get courseId and current status          │
│  - Validate user is authenticated           │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│  supabaseCourses.toggleCourseCompletion()   │
│  - Call database function                   │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│  DATABASE: complete_course(user, course)    │
├─────────────────────────────────────────────┤
│  Step 1: Get course points (100)            │
│  Step 2: Insert/Update user_course_progress │
│         → completed = true                  │
│         → completed_at = NOW()              │
│  Step 3: Update user_profiles.points        │
│         → points = points + 100             │
│  Step 4: Count completed courses            │
│  Step 5: Calculate new level                │
│         → level = (count / 2) + 1           │
│  Step 6: Update user_profiles.level         │
│  Step 7: Return JSON result                 │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│  RETURN TO FRONTEND                         │
│  {                                          │
│    success: true,                           │
│    points_awarded: 100,                     │
│    total_points: 200,                       │
│    level: 2,                                │
│    completed_courses: 2                     │
│  }                                          │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│  UI UPDATES                                 │
│  1. Show toast: "🎉 +100 points!"           │
│  2. Update stats display                    │
│  3. Trigger 'lessonCompleted' event         │
│  4. Refresh courses list                    │
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────────┐
│  EVENT LISTENERS                            │
│  - Dashboard refreshes stats                │
│  - Leaderboard refreshes rankings           │
│  - Both show updated points & level         │
└─────────────────────────────────────────────┘
```

## Level Calculation Flow

```
User completes courses → Count updated
                              │
                              ▼
         ┌────────────────────────────────┐
         │  Completed Courses Counter     │
         └────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
         ▼                       ▼
   Count = 0-1             Count = 2-3
   Level = 1               Level = 2
                                 │
                     ┌───────────┴───────────┐
                     │                       │
                     ▼                       ▼
               Count = 4-5             Count = 6-7
               Level = 3               Level = 4
                                             │
                                             ▼
                                       Count = 8+
                                       Level = 5+

Formula: level = Math.floor(completed_courses / 2) + 1
```

## Points Accumulation

```
Start: 0 points, Level 1
    │
    ▼ Complete Course 1
100 points, Level 1 (1/2 courses for Level 2)
    │
    ▼ Complete Course 2
200 points, Level 2 (0/2 courses for Level 3) ← LEVEL UP!
    │
    ▼ Complete Course 3
300 points, Level 2 (1/2 courses for Level 3)
    │
    ▼ Complete Course 4
400 points, Level 3 (0/2 courses for Level 4) ← LEVEL UP!
    │
    ▼ Complete Course 5
500 points, Level 3 (1/2 courses for Level 4)
    │
    ▼ Complete Course 6
600 points, Level 4 (0/2 courses for Level 5) ← LEVEL UP!
```

## Component Interaction

```
┌──────────────────────┐
│   CoursesPage.tsx    │
│                      │
│  State:              │
│  - courses[]         │◄─────┐
│  - userStats         │      │
│  - isAuthenticated   │      │
│                      │      │
│  Actions:            │      │
│  - fetchCourses()    │──────┘
│  - handleCompletion()│─────┐
└──────────────────────┘     │
                             │
┌──────────────────────┐     │
│  UserDashboard.tsx   │     │
│                      │     │
│  State:              │     │
│  - userStats         │◄────┤
│  - userProfile       │     │
│  - recentActivity    │     │
│                      │     │
│  Actions:            │     │
│  - fetchDashboard()  │◄────┤ Event: 'lessonCompleted'
│  - getLevelProgress()│     │
└──────────────────────┘     │
                             │
┌──────────────────────┐     │
│ FriendsLeaderboard   │     │
│                      │     │
│  State:              │     │
│  - leaderboardData[] │◄────┘
│  - loading           │
│                      │
│  Actions:            │
│  - fetchLeaderboard()│◄──── Event: 'lessonCompleted'
└──────────────────────┘
```

## Security Architecture (RLS)

```
┌─────────────────────────────────────────────┐
│              SUPABASE RLS POLICIES          │
├─────────────────────────────────────────────┤
│                                             │
│  courses table:                             │
│  ┌─────────────────────────────────────┐   │
│  │ SELECT: Allow ALL (anon, auth)      │   │
│  │ → Anyone can read course catalog    │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  user_course_progress table:                │
│  ┌─────────────────────────────────────┐   │
│  │ SELECT: auth.uid() = user_id        │   │
│  │ INSERT: auth.uid() = user_id        │   │
│  │ UPDATE: auth.uid() = user_id        │   │
│  │ → Users can only modify their own   │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  user_profiles table:                       │
│  ┌─────────────────────────────────────┐   │
│  │ SELECT: auth.uid() = id             │   │
│  │ INSERT: auth.uid() = id             │   │
│  │ UPDATE: auth.uid() = id             │   │
│  │ → Users can only access their own   │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  complete_course function:                  │
│  ┌─────────────────────────────────────┐   │
│  │ SECURITY DEFINER                    │   │
│  │ → Runs with elevated privileges     │   │
│  │ → Bypasses RLS for necessary ops    │   │
│  └─────────────────────────────────────┘   │
│                                             │
└─────────────────────────────────────────────┘
```

## User Journey Map

```
1. DISCOVERY
   └─> User navigates to Courses page
       └─> Sees 6 YouTube video courses
           └─> Attractive UI with stats

2. ENGAGEMENT
   └─> User watches a video
       └─> Learns Kolam techniques
           └─> Feels motivated to complete

3. COMPLETION
   └─> User checks "Mark as Complete"
       └─> System validates authentication
           └─> Database function executes
               └─> Points awarded (100)
                   └─> Level calculated
                       └─> Success toast shown

4. FEEDBACK
   └─> User sees updated stats
       └─> Points increased
           └─> Progress towards next level
               └─> Leaderboard rank updated

5. PROGRESSION
   └─> User continues to next course
       └─> Completes 2nd course → Level up!
           └─> Dashboard shows achievement
               └─> User motivated to continue

6. COMPETITION
   └─> User checks leaderboard
       └─> Sees ranking vs others
           └─> Motivated to earn more points
               └─> Completes more courses
```

## Technology Stack

```
┌─────────────────────────────────────────┐
│          FRONTEND (React)               │
├─────────────────────────────────────────┤
│  - TypeScript                           │
│  - React 18                             │
│  - Framer Motion (animations)           │
│  - Tailwind CSS (styling)               │
│  - Shadcn UI (components)               │
│  - Sonner (toast notifications)         │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│       SUPABASE CLIENT SDK               │
├─────────────────────────────────────────┤
│  - @supabase/supabase-js                │
│  - Real-time subscriptions              │
│  - Authentication                       │
│  - Database queries                     │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│       SUPABASE BACKEND                  │
├─────────────────────────────────────────┤
│  - PostgreSQL Database                  │
│  - Row Level Security (RLS)             │
│  - Database Functions (PL/pgSQL)        │
│  - Auto-update Triggers                 │
│  - RESTful API (auto-generated)         │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│         EXTERNAL SERVICES               │
├─────────────────────────────────────────┤
│  - YouTube Embed API                    │
│  - YouTube Video Player                 │
└─────────────────────────────────────────┘
```

## Performance Optimizations

```
1. Data Fetching
   ├─> Parallel queries (courses + progress)
   ├─> Cached user profile
   └─> Single database round-trip

2. UI Updates
   ├─> Optimistic UI updates
   ├─> Debounced refresh events
   └─> Progressive loading states

3. Database
   ├─> Indexed foreign keys
   ├─> Composite unique constraints
   └─> Function-based level calculation

4. Events
   ├─> Custom events for inter-component communication
   ├─> Event cleanup on unmount
   └─> Prevented duplicate refreshes
```

---

**This architecture provides a scalable, secure, and performant courses system!**
