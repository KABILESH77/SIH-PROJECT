import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Checkbox } from '../ui/checkbox';
import { motion } from 'motion/react';
import { useAccessibility } from '../context/AccessibilityContext';
import apiService, { Course, Lesson } from '../../services/api';
import { toast } from 'sonner';
import KolamLoader from '../ui/kolam-loader';
import { 
  ArrowLeft,
  PlayCircle,
  CheckCircle,
  Clock,
  Star,
  BookOpen,
  Video,
  Lock,
  Coins,
  User,
  Users,
  Award
} from 'lucide-react';

interface CourseDetailPageProps {
  courseData?: any;
  onPageChange?: (page: string, data?: any) => void;
}

const CourseDetailPage: React.FC<CourseDetailPageProps> = ({ courseData, onPageChange }) => {
  const { translations, settings } = useAccessibility();
  const currentLang = translations[settings.language] || translations['en'];
  
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);
  const [updatingLesson, setUpdatingLesson] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseData?.courseId) {
        toast.error('Course ID not provided');
        onPageChange?.('courses');
        return;
      }

      try {
        setLoading(true);
        const response = await apiService.getCourseById(courseData.courseId);
        
        if (response.success && response.data) {
          setCourse(response.data.course);
        } else {
          toast.error('Failed to load course');
          onPageChange?.('courses');
        }
      } catch (error: any) {
        console.error('Failed to fetch course:', error);
        toast.error(error.message || 'Failed to load course');
        onPageChange?.('courses');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseData, onPageChange]);

  const handleLessonToggle = async (lesson: Lesson) => {
    if (!course || !apiService.isAuthenticated()) {
      toast.error('Please login to complete lessons');
      return;
    }

    if (lesson.isCompleted) {
      // Lesson already completed, can't uncheck
      return;
    }

    if (course.isLocked) {
      toast.error('Course is locked. Complete previous level first.');
      return;
    }

    try {
      setUpdatingLesson(lesson.lessonId);
      const response = await apiService.completeLesson(course._id, lesson.lessonId);
      
      if (response.success && response.data) {
        // Update local state
        if (course) {
          const updatedLessons = course.lessons.map(l => 
            l.lessonId === lesson.lessonId 
              ? { ...l, isCompleted: true }
              : l
          );
          
          const progress = response.data.progress;
          const updatedCourse: Course = {
            ...course,
            lessons: updatedLessons,
            completedLessons: progress.completedLessons,
            completedLessonsCount: progress.completedLessons.length,
            progressPercentage: progress.progressPercentage,
            isCompleted: progress.isCompleted
          };
          
          setCourse(updatedCourse);
          
          // Show points awarded
          const pointsAwarded = response.data.pointsAwarded || 0;
          const totalPoints = response.data.totalPoints || 0;
          const level = response.data.level || 1;
          
          toast.success(`Lesson completed! +${pointsAwarded} points (Total: ${totalPoints}, Level: ${level})`);
          
          // Dispatch custom event to notify dashboard to refetch
          window.dispatchEvent(new CustomEvent('lessonCompleted', {
            detail: { totalPoints, level, pointsAwarded }
          }));
          
          if (progress.isCompleted) {
            toast.success('Course completed! Next level unlocked!');
          }
          
          if (progress.nextCourseUnlocked) {
            toast.success('Next course unlocked!');
          }
        }
      }
    } catch (error: any) {
      console.error('Failed to complete lesson:', error);
      toast.error(error.message || 'Failed to complete lesson');
    } finally {
      setUpdatingLesson(null);
    }
  };

  if (loading) {
    return (
      <div className="px-4 py-16">
        <KolamLoader message="Preparing your Kolam lesson..." />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen py-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Course not found</p>
          <Button onClick={() => onPageChange?.('courses')}>Back to Courses</Button>
        </div>
      </div>
    );
  }

  const progressPercentage = course.progressPercentage || 0;
  const totalLessons = course.totalLessons || (course.lessons ? course.lessons.length : 0);
  const completedLessonsCount = course.completedLessonsCount || (course.completedLessons ? course.completedLessons.length : 0);

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Button
            variant="ghost"
            onClick={() => onPageChange?.('courses')}
            className="rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
        </motion.div>

        {/* Course Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="rounded-2xl border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <Badge variant="outline" className="rounded-full">
                      Level {course.level}
                    </Badge>
                    <Badge variant={course.status === 'completed' ? 'default' : course.status === 'in-progress' ? 'secondary' : 'outline'} className="rounded-full">
                      {course.status === 'completed' ? 'Completed' : 
                       course.status === 'in-progress' ? 'In Progress' : 
                       course.isLocked ? 'Locked' : 'Available'}
                    </Badge>
                  </div>
                  <CardTitle className="text-3xl mb-3">{course.title}</CardTitle>
                  <p className="text-muted-foreground text-lg mb-4">{course.description}</p>
                  
                  <div className="flex flex-wrap gap-4 text-sm">
                    {course.instructor && (
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">{course.instructor}</span>
                      </div>
                    )}
                    {course.duration && (
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">{course.duration}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span className="text-muted-foreground">{totalLessons} lessons</span>
                    </div>
                    {course.rating !== undefined && course.rating > 0 && (
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-accent fill-current" />
                        <span className="text-muted-foreground">{course.rating.toFixed(1)}</span>
                      </div>
                    )}
                    {course.students !== undefined && course.students > 0 && (
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">{course.students} students</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <Coins className="w-4 h-4 text-primary" />
                      <span className="text-muted-foreground">{course.points} points</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Dynamic Progress Bar */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Course Progress</span>
                  <span className="text-muted-foreground">
                    {completedLessonsCount} of {totalLessons} lessons completed
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
                <div className="text-center">
                  <span className="text-2xl font-bold text-primary">{progressPercentage}%</span>
                </div>
              </div>

              {course.isCompleted && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                  <div className="flex items-center space-x-2">
                    <Award className="w-5 h-5 text-green-600" />
                    <span className="font-semibold text-green-800 dark:text-green-200">
                      Course Completed! 🎉
                    </span>
                  </div>
                </div>
              )}

              {course.isLocked && (
                <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-center space-x-2">
                    <Lock className="w-5 h-5 text-yellow-600" />
                    <span className="font-semibold text-yellow-800 dark:text-yellow-200">
                      This course is locked. Complete the previous level to unlock.
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Lessons List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="rounded-2xl border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5" />
                <span>Lessons</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {course.lessons && course.lessons.length > 0 ? (
                  course.lessons
                    .sort((a, b) => a.order - b.order)
                    .map((lesson, index) => (
                      <motion.div
                        key={lesson.lessonId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`flex items-center space-x-4 p-4 rounded-xl border transition-colors ${
                          lesson.isCompleted
                            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                            : 'bg-gray-100 border-border hover:bg-gray-200'
                        }`}
                      >
                        <Checkbox
                          checked={lesson.isCompleted || false}
                          onCheckedChange={() => handleLessonToggle(lesson)}
                          disabled={course.isLocked || lesson.isCompleted || updatingLesson === lesson.lessonId}
                          className="rounded"
                        />
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-muted-foreground">
                              Lesson {lesson.order}
                            </span>
                            {lesson.isCompleted && (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            )}
                          </div>
                          <h4 className="font-semibold text-foreground">{lesson.title}</h4>
                          {lesson.content && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {lesson.content}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          {lesson.videoUrl && (
                            <Badge variant="outline" className="rounded-full">
                              <Video className="w-3 h-3 mr-1" />
                              Video
                            </Badge>
                          )}
                          {updatingLesson === lesson.lessonId && (
                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          )}
                        </div>
                      </motion.div>
                    ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No lessons available for this course.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
