# Quick Reference - Courses System

## 🚀 Quick Start (For Developers)

### 1. Set Up Database (One-time)
```sql
-- Go to Supabase SQL Editor and run these scripts
-- See SUPABASE_COURSES_SCHEMA.md for complete SQL
```

### 2. Key Files
- **Service**: `src/services/supabase.ts`
- **Courses Page**: `src/components/pages/CoursesPage.tsx`
- **Dashboard**: `src/components/pages/UserDashboard.tsx`
- **Leaderboard**: `src/components/ui/friends-leaderboard.tsx`

## 📊 System Rules

| Feature | Rule |
|---------|------|
| Points per course | **100 points** |
| Level up requirement | **2 completed courses** |
| Level calculation | `(completed_courses / 2) + 1` |
| Starting level | **Level 1** |
| Starting points | **0 points** |

## 🎬 YouTube Videos

| # | Video ID | Title |
|---|----------|-------|
| 1 | E_9FtRvGcs0 | Introduction to Kolam Art |
| 2 | 5oWLNzx9IAk | Basic Kolam Patterns |
| 3 | lO8sUTl1RVY | Pulli Kolam Techniques |
| 4 | T_SIfMYuVwg | Festival Kolam Designs |
| 5 | z6sV6BCJDQY | Advanced Kolam Patterns |
| 6 | iO0iJw-mVfI | Kolam Mastery & Innovation |

## 🗄️ Database Tables

### courses
```
id, video_url, youtube_video_id, title, description, 
order_index, points, created_at, updated_at
```

### user_course_progress
```
id, user_id, course_id, completed, completed_at,
created_at, updated_at
```

### user_profiles
```
id, username, email, points, level,
created_at, updated_at
```

## 🔧 Key Functions

### Frontend (TypeScript)
```typescript
// Fetch all courses with user progress
await supabaseCourses.getAllCourses()

// Mark course complete/incomplete
await supabaseCourses.toggleCourseCompletion(courseId, true)

// Get user profile (points, level)
await supabaseCourses.getUserProfile()

// Get leaderboard
await supabaseCourses.getLeaderboard(limit)

// Get completed courses count
await supabaseCourses.getCompletedCoursesCount()
```

### Backend (SQL)
```sql
-- Complete a course (awards points, updates level)
SELECT complete_course(user_id::uuid, course_id::uuid);
```

## 📈 User Journey

1. **Sign In** → User profile created in `user_profiles`
2. **Navigate to Courses** → See 6 embedded YouTube videos
3. **Watch Video** → Learn Kolam techniques
4. **Check Completion Box** → Triggers:
   - ✅ Mark as completed in database
   - ✅ Award 100 points
   - ✅ Update level if needed
   - ✅ Show success toast
   - ✅ Refresh dashboard
   - ✅ Update leaderboard
5. **View Dashboard** → See updated stats
6. **Check Leaderboard** → See ranking

## 🎯 Level Progression

| Level | Courses Needed | Total Points (min) |
|-------|----------------|-------------------|
| 1 | 0-1 | 0-100 |
| 2 | 2-3 | 200-300 |
| 3 | 4-5 | 400-500 |
| 4 | 6-7 | 600-700 |
| 5 | 8-9 | 800-900 |

## 🔐 Security (RLS Policies)

- ✅ Users can read all courses
- ✅ Users can only modify their own progress
- ✅ Users can only see/edit their own profile
- ✅ Database functions run with elevated privileges

## 🎨 UI Components

### Courses Page
- Video embed (iframe)
- Title & description
- Completion checkbox
- Stats cards (Total, Completed, Points, Level)
- Info cards (Points per course, Level requirement, Leaderboard link)

### Dashboard
- User stats with course metrics
- Level progress bar (course-based)
- Recent activity feed
- Leaderboard preview

### Leaderboard
- User rankings by points
- Shows level for each user
- Auto-refreshes on course completion

## 🐛 Common Issues

### Courses not showing
- ✅ Run SQL insert script for courses
- ✅ Check `.env` has correct Supabase credentials

### Can't mark complete
- ✅ Ensure user is signed in
- ✅ Check RLS policies are set up
- ✅ Verify `complete_course` function exists

### Points not updating
- ✅ Check Supabase logs
- ✅ Test `complete_course` function manually
- ✅ Verify user profile exists

## 📞 Support Files

- **Setup Guide**: `COURSES_SETUP_GUIDE.md`
- **Database Schema**: `SUPABASE_COURSES_SCHEMA.md`
- **Implementation Summary**: `COURSES_IMPLEMENTATION_SUMMARY.md`

## ✅ Checklist for Setup

- [ ] Create `courses` table in Supabase
- [ ] Create `user_course_progress` table
- [ ] Create `user_profiles` table
- [ ] Enable RLS on all tables
- [ ] Add RLS policies
- [ ] Insert 6 course records
- [ ] Create `complete_course` function
- [ ] Create auto-update triggers
- [ ] Test in application
- [ ] Verify points awarded
- [ ] Verify level updates
- [ ] Check leaderboard

---

**For detailed instructions, see `COURSES_SETUP_GUIDE.md`**
