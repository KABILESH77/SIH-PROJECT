import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { motion } from 'motion/react';
import { useAccessibility } from '../context/AccessibilityContext';
import { toast } from 'sonner';
import KolamLoader from '../ui/kolam-loader';
import { ContentCard } from '../ui/content-card';
import { supabaseCourses, CourseWithProgress, supabaseAuth } from '../../services/supabase';
import { 
  BookOpen,
  PlayCircle,
  CheckCircle,
  Coins,
  Trophy,
  Target,
  TrendingUp,
  Award,
  Sparkles
} from 'lucide-react';

interface CoursesPageProps {
  onPageChange?: (page: string, data?: any) => void;
}

const CoursesPage: React.FC<CoursesPageProps> = ({ onPageChange }) => {
  const { translations, settings } = useAccessibility();
  const currentLang = translations[settings.language] || translations['en'];
  
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseWithProgress[]>([]);
  const [userStats, setUserStats] = useState({
    totalPoints: 0,
    completedCourses: 0,
    level: 1
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Fetch courses and user stats
  useEffect(() => {
    fetchCoursesAndStats();
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await supabaseAuth.getUser();
      setIsAuthenticated(!!user);
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  const fetchCoursesAndStats = async () => {
    try {
      setLoading(true);
      
      // Fetch courses with progress
      const coursesData = await supabaseCourses.getAllCourses();
      setCourses(coursesData);

      // Fetch user profile for stats
      try {
        const profile = await supabaseCourses.getUserProfile();
        if (profile) {
          const completedCount = await supabaseCourses.getCompletedCoursesCount();
          setUserStats({
            totalPoints: profile.points,
            completedCourses: completedCount,
            level: profile.level
          });
        }
      } catch (error) {
        // User might not be authenticated or profile doesn't exist
        console.log('Could not fetch user profile:', error);
      }
    } catch (error: any) {
      console.error('Failed to fetch courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseCompletion = async (courseId: string, currentlyCompleted: boolean) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to track your progress');
      return;
    }

    try {
      const newCompletionStatus = !currentlyCompleted;
      
      // Toggle completion
      const result = await supabaseCourses.toggleCourseCompletion(courseId, newCompletionStatus);
      
      if (newCompletionStatus && result) {
        toast.success(`🎉 Course completed! +${result.points_awarded} points`, {
          description: `Total points: ${result.total_points} | Level: ${result.level}`
        });
      } else {
        toast.success('Course marked as incomplete');
      }

      // Refresh courses and stats
      await fetchCoursesAndStats();

      // Trigger dashboard refresh if on dashboard page
      window.dispatchEvent(new Event('lessonCompleted'));
    } catch (error: any) {
      console.error('Failed to update course completion:', error);
      toast.error('Failed to update course progress');
    }
  };

  // Extract YouTube video ID from URL
  const getYouTubeEmbedUrl = (videoId: string) => {
    return `https://www.youtube.com/embed/${videoId}`;
  };

  if (loading) {
    return (
      <div className="px-4 py-16">
        <KolamLoader message="Loading courses..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-gradient-to-b from-background to-muted/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <ContentCard
            title="Kolam Learning Academy"
            subtitle="Master the ancient art of Kolam through video courses. Complete courses to earn points and level up!"
            variant="default"
            align="center"
          />
        </motion.div>

        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-2">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{courses.length}</div>
                  <div className="text-sm text-muted-foreground">Total Courses</div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{userStats.completedCourses}</div>
                  <div className="text-sm text-muted-foreground">Completed</div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center mx-auto mb-2">
                    <Coins className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{userStats.totalPoints}</div>
                  <div className="text-sm text-muted-foreground">Total Points</div>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-2">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-foreground">{userStats.level}</div>
                  <div className="text-sm text-muted-foreground">Current Level</div>
                </div>
              </div>
              
              {!isAuthenticated && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    Sign in to track your progress and earn points!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-3 gap-4 mb-8"
        >
          <Card className="rounded-xl border-0 shadow bg-primary/5">
            <CardContent className="p-4 flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Coins className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-foreground">100 Points</div>
                <div className="text-xs text-muted-foreground">Per Course Completed</div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border-0 shadow bg-secondary/5">
            <CardContent className="p-4 flex items-center space-x-3">
              <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-foreground">2 Courses</div>
                <div className="text-xs text-muted-foreground">Level Up Requirement</div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border-0 shadow bg-accent/5">
            <CardContent className="p-4 flex items-center space-x-3">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-semibold text-foreground">Leaderboard</div>
                <div className="text-xs text-muted-foreground">Compete with Others</div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Courses Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid lg:grid-cols-2 gap-8"
        >
          {courses.map((course, index) => (
            <Card key={course.id} className="rounded-2xl border-0 shadow-lg group hover:shadow-xl transition-all duration-300 overflow-hidden">
              {/* Video Container */}
              <div className="relative bg-black" style={{ height: '320px' }}>
                <iframe
                  src={getYouTubeEmbedUrl(course.youtube_video_id)}
                  title={course.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                
                {/* Completion Overlay */}
                {course.completed && (
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-green-500 text-white rounded-full">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Completed
                    </Badge>
                  </div>
                )}

                {/* Course Number Badge */}
                <div className="absolute top-4 right-4">
                  <Badge variant="outline" className="rounded-full bg-white text-foreground font-bold">
                    #{course.order_index}
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Course Info */}
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-2 flex items-center">
                      {course.title}
                      {course.completed && (
                        <Sparkles className="w-5 h-5 ml-2 text-accent" />
                      )}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {course.description || 'Learn Kolam art techniques and patterns.'}
                    </p>
                  </div>
                    
                  {/* Course Stats */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Coins className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        {course.points} Points
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <PlayCircle className="w-4 h-4 text-secondary" />
                      <span className="text-sm text-muted-foreground">
                        Video Course
                      </span>
                    </div>
                  </div>
                  
                  {/* Completion Checkbox */}
                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          id={`course-${course.id}`}
                          checked={course.completed}
                          onCheckedChange={() => handleCourseCompletion(course.id, course.completed)}
                          disabled={!isAuthenticated}
                          className="h-5 w-5"
                        />
                        <label
                          htmlFor={`course-${course.id}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {course.completed ? 'Completed' : 'Mark as Complete'}
                        </label>
                      </div>

                      {course.completed && course.completed_at && (
                        <div className="text-xs text-muted-foreground">
                          {new Date(course.completed_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {courses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No courses available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesPage;