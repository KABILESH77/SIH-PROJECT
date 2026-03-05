import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { useAccessibility } from '../context/AccessibilityContext';
import apiService from '../../services/api';
import { supabaseAuth, supabaseCourses } from '../../services/supabase';
import { motion } from 'motion/react';
import {
  UserCircle,
  Star,
  Crown,
  Activity,
  Clock,
  Mail,
  TrendingUp,
  Coins,
  Flame,
} from 'lucide-react';
import FriendsLeaderboard from '../ui/friends-leaderboard';
import PurchaseStats from '../ui/PurchaseStats';
import UserRevenueChart from '../profile/UserRevenueChart';
import UserStatsCard from '../profile/UserStatsCard';
import UserPatternProgress from '../profile/UserPatternProgress';

interface ProfilePageProps {
  username?: string;
}

interface UserStats {
  totalPoints: number;
  level: number;
  badges: number;
  totalPatterns: number;
  completedCourses: number;
  // Streak is kept for parity with the original dashboard stats (currently computed as 0 there too)
  streak: number;
}

interface RecentItem {
  action: string;
  time: string;
  points: number;
  type: string;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ username = 'Student' }) => {
  const { translations, settings } = useAccessibility();
  const currentLang = translations[settings.language] || translations['en'];

  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<{ username?: string; email?: string } | null>(
    null,
  );
  const [userStats, setUserStats] = useState<UserStats>({
    totalPoints: 0,
    level: 1,
    badges: 0,
    totalPatterns: 0,
    completedCourses: 0,
    streak: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentItem[]>([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        // Try Supabase first for core profile stats
        try {
          const isAuth = await supabaseAuth.getUser();
          if (isAuth) {
            const profile = await supabaseCourses.getUserProfile();
            const completedCount = await supabaseCourses.getCompletedCoursesCount();

            if (profile) {
              setUserStats((prev) => ({
                ...prev,
                totalPoints: profile.points,
                level: profile.level,
                completedCourses: completedCount,
              }));

              setUserProfile({
                username: profile.username || 'Student',
                email: profile.email || '',
              });
            }
          }
        } catch {
          // Supabase optional – fall back to backend
        }

        // Backend dashboard info for activity + additional metadata
        if (apiService.isAuthenticated()) {
          const response = await apiService.getDashboardInfo();
          if (response.success && response.data) {
            const { profile, activityCount, recentActivities } = response.data;

            setUserProfile((prev) => ({
              username: profile.username || prev?.username || 'Student',
              email: profile.email || prev?.email || '',
            }));

            setUserStats((prev) => ({
              ...prev,
              totalPatterns: activityCount || 0,
              // keep points / level from Supabase if already set
              totalPoints: prev.totalPoints || profile.rewardPoints || 0,
              level: prev.level || profile.level || 1,
            }));

            const mapped: RecentItem[] = (recentActivities || []).map((activity: any) => ({
              action: activity.action,
              time: new Date(activity.createdAt).toLocaleString(),
              points: activity.metadata?.points || 0,
              type: activity.metadata?.type || 'activity',
            }));

            setRecentActivity(mapped);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const displayName = userProfile?.username || username;
  const email = userProfile?.email || 'Not provided';

  const getLevelProgress = () => {
    const coursesForCurrentLevel = (userStats.level - 1) * 2;
    const coursesForNextLevel = userStats.level * 2;
    const currentLevelCourses = userStats.completedCourses - coursesForCurrentLevel;
    const maxLevelCourses = coursesForNextLevel - coursesForCurrentLevel;
    if (maxLevelCourses <= 0) return 0;
    return Math.min((currentLevelCourses / maxLevelCourses) * 100, 100);
  };

  const rankLabel =
    userStats.level >= 10
      ? 'Kolam Sage'
      : userStats.level >= 5
      ? 'Cultural Explorer'
      : 'Emerging Artist';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <div className="w-5 h-5 bg-accent rounded-full animate-pulse" />
          </div>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-0 bg-white/95">
            <CardContent className="p-6 flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16 rounded-full shadow-md bg-primary/10">
                  <AvatarFallback>
                    <UserCircle className="w-10 h-10 text-primary" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-semibold text-foreground mb-1">
                    {currentLang.dashboard?.welcomeBack || 'Welcome back,'} {displayName}!
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Your personalized journey across Kolam, Rangoli, and Mandala traditions.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 md:ml-auto">
                <Badge variant="secondary" className="rounded-full px-3 py-1 flex items-center gap-1">
                  <Crown className="w-3 h-3" />
                  Level {userStats.level}
                </Badge>
                <Badge variant="outline" className="rounded-full px-3 py-1 flex items-center gap-1">
                  <Star className="w-3 h-3 text-primary" />
                  {userStats.totalPoints} pts
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Summary cards from Dashboard: Total Points, Current Level, Current Streak, Patterns Created */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <Coins className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">
                {userStats.totalPoints.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Total Points</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <Crown className="w-8 h-8 text-secondary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">Level {userStats.level}</div>
              <div className="text-sm text-muted-foreground">Current Level</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <Flame className="w-8 h-8 text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{userStats.streak}</div>
              <div className="text-sm text-muted-foreground">Current Streak</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{userStats.totalPatterns}</div>
              <div className="text-sm text-muted-foreground">Patterns Created</div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="mt-8 space-y-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <UserRevenueChart />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <UserStatsCard />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <UserPatternProgress />
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
          <PurchaseStats />
        </motion.div>

        {/* Main grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column: progress + account */}
          <div className="space-y-6 lg:col-span-2">
            {/* Progress overview */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <span>Progress overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress to level {userStats.level + 1}</span>
                    <span className="text-muted-foreground">
                      {Math.floor(getLevelProgress())}% complete
                    </span>
                  </div>
                  <Progress value={getLevelProgress()} className="h-3 rounded-full" />
                  <div className="grid sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Total points</p>
                      <p className="font-semibold text-foreground">
                        {userStats.totalPoints.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Patterns created</p>
                      <p className="font-semibold text-foreground">{userStats.totalPatterns}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Courses completed</p>
                      <p className="font-semibold text-foreground">{userStats.completedCourses}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Account information */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCircle className="w-5 h-5 text-primary" />
                    <span>Account information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Display name</p>
                      <p className="font-medium text-foreground">{displayName}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="font-medium text-foreground flex items-center gap-1">
                        <Mail className="w-3 h-3 text-muted-foreground" />
                        {email}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Rank</p>
                      <p className="font-medium text-foreground">{rankLabel}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Badges earned</p>
                      <p className="font-medium text-foreground">{userStats.badges}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right column: quick stats + recent activity */}
          <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    <span>Quick snapshot</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Total patterns created</span>
                    <Badge variant="secondary" className="rounded-full px-2 py-1">
                      {userStats.totalPatterns}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Level</span>
                    <Badge variant="outline" className="rounded-full px-2 py-1">
                      {userStats.level}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Points available</span>
                    <Badge variant="outline" className="rounded-full px-2 py-1">
                      {userStats.totalPoints}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-0 max-h-[320px] overflow-hidden flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    <span>Recent activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 overflow-y-auto pr-1">
                  {recentActivity.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No recent activity yet. Start a recreator or course to see your timeline here.
                    </p>
                  )}
                  {recentActivity.map((activity, index) => (
                    <div
                      key={`${activity.action}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white/90 px-3 py-2"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {activity.action}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{activity.time}</p>
                      </div>
                      {activity.points > 0 && (
                        <Badge variant="secondary" className="text-[10px] rounded-full px-2 py-0.5">
                          +{activity.points}
                        </Badge>
                      )}

                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border-0 bg-white">
                <CardContent className="p-4">
                  <FriendsLeaderboard
                    className="w-full justify-start bg-transparent border-0 shadow-none hover:bg-gray-50"
                    currentUser={userProfile?.username || username}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;


