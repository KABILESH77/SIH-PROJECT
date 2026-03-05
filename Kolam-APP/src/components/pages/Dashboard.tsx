import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { ChevronLeft, ChevronRight as ChevronRightIcon, MapPin } from 'lucide-react';
import FriendsLeaderboard from '../ui/friends-leaderboard';
import KolamLoader from '../ui/kolam-loader';
import IndiaMap from '../ui/IndiaMap';
import apiService from '../../services/api';
import { supabaseCourses, supabaseAuth } from '../../services/supabase';
import { toast } from 'sonner';
import {
  Camera,
  BookOpen,
  PenTool,
  History,
  Settings,
  Target,
  Trophy,
  Star,
  Clock,
  Calendar,
  CheckCircle,
  Gift,
  Crown,
  Sparkles,
  Heart,
  Zap,
  Lock,
  Unlock,
  Medal,
  BarChart3,
  Activity as ActivityIcon,
  Eye,
  PlayCircle,
  ChevronRight,
  Coins,
  Flame,
  ArrowRight,
  ScanLine,
  Grid3X3,
  Users,
  MessageCircle,
  Triangle,
  Sparkles as SparklesIcon,
  Flower,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

interface DashboardPageProps {
  onPageChange: (page: string, data?: any) => void;
  username?: string;
}

// Hero carousel images
const heroCarouselImages = [
  'https://i.redd.it/r7a3xe46dff81.jpg',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoQTy0985z6ZgC9zcYRsLKB0DkU6404L_oNQ&s',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRahvJt0KilUk6Jhbil2XaBxOiQ-WS_yoAFBg&s',
  'https://lh3.googleusercontent.com/d/1Rx911IUNhOju7QGOeRHBVPMfTzyhAIst',
  'https://lh3.googleusercontent.com/d/1jlCqc76NX-2t-4fYL_s_Q_76_m_gEpE-',
  'https://lh3.googleusercontent.com/d/1zsR1MljFUzxV8ogZRgEnhvqRSisVzwey',
];

// Refactored dashboard layout. All navigation still uses the existing onPageChange routes.
const DashboardPage: React.FC<DashboardPageProps> = ({ onPageChange, username = 'Student' }) => {
  const { translations, settings } = useAccessibility();
  const currentLang = translations[settings.language] || translations['en'];
  const generatorsRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userStats, setUserStats] = useState({
    totalPoints: 0,
    level: 1,
    streak: 0,
    totalPatterns: 0,
    completedCourses: 0,
    badges: 0,
  });
  const [dailyChallenge] = useState({
    title: 'Symmetric Pulli Kolam Challenge',
    description:
      'Create a 7×7 Pulli Kolam pattern with perfect 4-fold symmetry using traditional rice flour colors',
    points: 150,
    difficulty: 'Intermediate',
    timeRemaining: '18h 42m',
    progress: 0,
    completed: false,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [availableRewards, setAvailableRewards] = useState([
    { name: 'Golden Color Palette', cost: 500, unlocked: false, type: 'tools' },
    { name: 'Advanced Symmetry Tools', cost: 750, unlocked: true, type: 'tools' },
    { name: 'Temple Pattern Collection', cost: 1000, unlocked: false, type: 'templates' },
    { name: 'Master Class Access', cost: 1200, unlocked: false, type: 'course' },
    { name: 'Pattern Export Pro', cost: 300, unlocked: true, type: 'feature' },
  ]);
  const [achievements] = useState([
    { name: 'First Steps', description: 'Created your first Kolam', earned: false, date: '' },
    { name: 'Pattern Explorer', description: 'Created 10 different patterns', earned: false, date: '' },
    { name: 'Cultural Scholar', description: 'Completed 3 courses', earned: false, date: '' },
    { name: 'Daily Devotee', description: 'Maintain 7-day streak', earned: false, date: '' },
    {
      name: 'Symmetry Master',
      description: 'Create 5 perfect symmetrical patterns',
      earned: false,
      progress: 0,
    },
    {
      name: 'Festival Artist',
      description: 'Complete all Rangoli challenges',
      earned: false,
      progress: 0,
    },
    {
      name: 'Traditional Keeper',
      description: 'Learn all classical patterns',
      earned: false,
      progress: 0,
    },
    {
      name: 'Community Helper',
      description: 'Share 10 patterns',
      earned: false,
      progress: 0,
    },
  ]);
  const [courses] = useState([
    {
      name: 'Pulli Kolam Fundamentals',
      progress: 0,
      lessons: 8,
      completed: 0,
      points: 400,
      status: 'locked',
    },
    {
      name: 'Sacred Geometry Basics',
      progress: 0,
      lessons: 6,
      completed: 0,
      points: 240,
      status: 'locked',
    },
    {
      name: 'Festival Rangoli Designs',
      progress: 0,
      lessons: 10,
      completed: 0,
      points: 500,
      status: 'locked',
    },
    {
      name: 'Advanced Symmetry Techniques',
      progress: 0,
      lessons: 8,
      completed: 0,
      points: 150,
      status: 'locked',
    },
    {
      name: 'Poo Kolam Mastery',
      progress: 0,
      lessons: 7,
      completed: 0,
      points: 0,
      status: 'locked',
    },
  ]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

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
                rewardPoints: profile.points,
                level: profile.level,
              });
            }
          }
        } catch {
          // Supabase data optional; fall back to backend if needed
        }

        if (apiService.isAuthenticated()) {
          const response = await apiService.getDashboardInfo();

          if (response.success && response.data) {
            const { profile, activityCount, recentActivities } = response.data;

            setUserProfile((prev: any) => ({
              ...prev,
              username: profile.username || prev?.username || 'Student',
              email: profile.email || prev?.email || '',
            }));

            setUserStats((prev) => ({
              ...prev,
              totalPatterns: activityCount || 0,
              streak: 0,
              badges: 0,
              totalPoints: prev.totalPoints > 0 ? prev.totalPoints : profile.rewardPoints || 0,
              level: prev.level > 1 ? prev.level : profile.level || 1,
            }));

            const formattedActivities = (recentActivities || []).map((activity: any) => ({
              action: activity.action,
              points: activity.metadata?.points || 0,
              time: formatTimeAgo(new Date(activity.createdAt)),
              type: activity.metadata?.type || 'activity',
            }));

            setRecentActivity(formattedActivities);
          }
        }
      } catch (error: any) {
        console.error('Failed to fetch dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    const handleLessonCompleted = () => {
      fetchDashboardData();
    };

    window.addEventListener('lessonCompleted', handleLessonCompleted);

    return () => {
      window.removeEventListener('lessonCompleted', handleLessonCompleted);
    };
  }, []);

  // Auto-slide carousel every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroCarouselImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Carousel navigation handlers
  const goToPrevImage = useCallback(() => {
    setCurrentImageIndex((prev) => (prev - 1 + heroCarouselImages.length) % heroCarouselImages.length);
  }, []);

  const goToNextImage = useCallback(() => {
    setCurrentImageIndex((prev) => (prev + 1) % heroCarouselImages.length);
  }, []);

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'course':
        return BookOpen;
      case 'create':
        return Star;
      case 'challenge':
        return Target;
      case 'achievement':
        return Trophy;
      default:
        return ActivityIcon;
    }
  };

  const getLevelProgress = () => {
    const coursesForCurrentLevel = (userStats.level - 1) * 2;
    const coursesForNextLevel = userStats.level * 2;
    const currentLevelCourses = userStats.completedCourses - coursesForCurrentLevel;
    const maxLevelCourses = coursesForNextLevel - coursesForCurrentLevel;

    if (maxLevelCourses <= 0) return 0;
    return Math.min((currentLevelCourses / maxLevelCourses) * 100, 100);
  };

  const claimReward = (
    reward: { name: string; cost: number; unlocked: boolean; type: string },
    index: number,
  ) => {
    if (userStats.totalPoints >= reward.cost && !reward.unlocked) {
      setUserStats((prev) => ({
        ...prev,
        totalPoints: prev.totalPoints - reward.cost,
      }));

      setAvailableRewards((prev) =>
        prev.map((r, i) => (i === index ? { ...r, unlocked: true } : r)),
      );
    }
  };

  const scrollToGenerators = () => {
    if (generatorsRef.current) {
      generatorsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const stats = [
    { icon: Star, label: 'Traditional Patterns', value: '500+' },
    { icon: Users, label: 'Active Users', value: '10K+' },
    { icon: Zap, label: 'Patterns Created', value: '50K+' }
  ];

  const generators = [
    {
      name: 'Sikku-Kolam Recreator',
      description: 'Dot-based looping kolams with classical symmetry',
      icon: Grid3X3,
      route: 'sikku-kolam-generator'
    },
    {
      name: 'Jothi Chita Recreator',
      description: 'Glowing Tamil-style kolams with flowing strokes',
      icon: SparklesIcon,
      route: 'jothi-kolam'
    },
    {
      name: 'Aripan',
      description: 'Bihar\'s ritual floor designs as precise rangoli',
      icon: History,
      route: 'aripan-kolam'
    },
    {
      name: 'Alpona',
      description: 'West Bengal\'s Alpona curves and floral motifs',
      icon: Flower,
      route: 'alpona-generator'
    },
    {
      name: 'Aipan Recreator',
      description: 'Uttarakhand\'s Aipan motifs with geometric rhythm',
      icon: Triangle,
      route: 'aipan-generator'
    },
    {
      name: 'Chowkpurana',
      description: 'UP folk rangoli with dense line work',
      icon: Grid3X3,
      route: 'chowkpurana-generator'
    },
    {
      name: 'Mandala Art Recreator',
      description: 'Parametric circular mandalas from geometric rings',
      icon: Star,
      route: 'mandala-generator'
    },
    {
      name: 'Hridaya',
      description: 'Heart-shaped kolam compositions for celebrations',
      icon: Heart,
      route: 'hridaya-generator'
    }
  ];


  const features = [
    {
      icon: ScanLine,
      title: 'AI Recognition',
      description: 'Upload or scan a kolam image to reconstruct its steps and export clean SVG strokes.',
      color: 'bg-primary',
      action: () => onPageChange('scan'),
      actionLabel: 'Open Scan & Infer'
    },
    {
      icon: Grid3X3,
      title: 'Interactive Recreators',
      description: 'Create beautiful kolam patterns with AI-assisted recreation tools for various styles.',
      color: 'bg-secondary',
      action: scrollToGenerators,
      actionLabel: 'Explore Recreators'
    },
    {
      icon: MessageCircle,
      title: 'Cultural Assistant',
      description: 'Dive into history, regional traditions, and mathematics behind every pattern family.',
      color: 'bg-accent',
      action: () => onPageChange('metadata'),
      actionLabel: 'Open Cultural Metadata'
    }
  ];

  const beneficiaries = [
    {
      title: 'Artists & Designers',
      description: 'Professional artists and designers who create traditional and contemporary kolam patterns for festivals, events, and commercial use.',
      icon: Sparkles
    },
    {
      title: 'Cultural Educators',
      description: 'Teachers, cultural centers, and educational institutions teaching traditional Indian art forms and preserving cultural heritage.',
      icon: BookOpen
    },
    {
      title: 'Event Planners',
      description: 'Wedding planners, festival organizers, and event management companies needing authentic kolam designs for decorations.',
      icon: Calendar
    },
    {
      title: 'Digital Creators',
      description: 'Content creators, social media influencers, and digital artists creating kolam-themed content and designs.',
      icon: Zap
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden min-h-screen">
        {/* Image Carousel Background */}
        <div className="absolute inset-0 z-0">
          {heroCarouselImages.map((src, index) => (
            <img
              key={index}
              src={src}
              alt={`Kolam pattern ${index + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ filter: 'brightness(0.5)', objectFit: 'cover', objectPosition: 'center' }}
            />
          ))}
          {/* Carousel Navigation Arrows */}
          <button
            onClick={goToPrevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center transition-all duration-300"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={goToNextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm flex items-center justify-center transition-all duration-300"
            aria-label="Next image"
          >
            <ChevronRightIcon className="w-6 h-6 text-white" />
          </button>
          {/* Carousel Indicators */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex gap-2">
            {heroCarouselImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentImageIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/70'
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>
        </div>
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 flex items-center justify-center min-h-screen">
          <div className="max-w-4xl text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              {/* Main Heading */}
              <div className="space-y-4">
                <Badge variant="secondary" className="px-4 py-2 rounded-full bg-white/30 border-white/40 text-white font-medium">
                  <Sparkles className="w-4 h-4 mr-2 text-white" />
                  Welcome back, {username}!
                </Badge>
                <div className="space-y-3">
                  <h1 
                    className="text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight drop-shadow-lg"
                    style={{ color: '#FFFFFF', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
                  >
                    Create Beautiful Kolam Patterns
                  </h1>
                  <p 
                    className="text-xl lg:text-2xl leading-relaxed drop-shadow-md"
                    style={{ color: '#FFFFFF', textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                  >
                    Where Math meets Magic, Every DAY!
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  onClick={scrollToGenerators}
                  className="group rounded-xl px-8 py-6 text-lg"
                >
                  Explore Recreators
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => onPageChange('scan')}
                  className="rounded-xl px-8 py-6 text-lg bg-white/20 border-white/50 text-white hover:bg-white/30 font-medium"
                >
                  <ScanLine className="w-5 h-5 mr-2" />
                  Scan Pattern
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Generators Section - 4 Grid in 2 Columns */}
      <div className="py-20" ref={generatorsRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">
              Recreators
            </h2>
            <p className="text-lg text-muted-foreground mt-2">
              Choose from a variety of AI-powered recreators to create unique patterns
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {generators.map((generator, index) => (
              <motion.div
                key={generator.route}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white h-full">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-3 text-base">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <generator.icon className="w-5 h-5 text-primary" />
                      </div>
                      {generator.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p>{generator.description}</p>
                    <Button
                      className="kolam-btn w-full justify-center rounded-xl"
                      onClick={() => onPageChange(generator.route)}
                    >
                      Open
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* States Section - India Map */}
      <div className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <Badge variant="outline" className="px-4 py-2 rounded-full">
                <MapPin className="w-4 h-4 mr-2" />
                States
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">
                Rangoli Traditions Across India
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                Explore the diverse rangoli art forms from different states of India. Hover over highlighted states to discover their unique traditional patterns.
              </p>
            </div>
            <IndiaMap className="py-8" />
          </motion.div>
        </div>
      </div>

      {/* Featured Video Section */}
      <div className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <Badge variant="outline" className="px-4 py-2 rounded-full">
                <PlayCircle className="w-4 h-4 mr-2" />
                Field Study
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">
                Our Visit to DakshinaChitra Heritage Museum
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                Witness our field study at DakshinaChitra Heritage Museum, where we explored authentic kolam traditions and learned from master artisans
              </p>
            </div>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src="https://drive.google.com/file/d/1kzCTRafwv75Q5KzUz5TTuulSYSiLJaIA/preview"
                className="absolute top-0 left-0 w-full h-full border-0"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title="Featured Kolam Video"
              />
            </div>
            {/* Field Study Button */}
            <div className="text-center pt-4">
              <Button
                size="lg"
                onClick={() => onPageChange('field-study')}
                className="rounded-xl px-8 py-6 text-lg gap-2"
              >
                <Camera className="w-5 h-5" />
                View Field Study Gallery
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Why Kolamist - Business Model Section */}
      <div className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="space-y-4">
              <Badge variant="outline" className="px-4 py-2 rounded-full">
                Business Model
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">
                Why Kolamist?
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Kolamist serves a diverse community of users who benefit from AI-powered kolam creation tools, 
                cultural preservation, and educational resources.
              </p>
            </div>
            {/* Bento Grid Layout - 2 cards per row, no gaps */}
            <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden shadow-xl">
              {beneficiaries.map((beneficiary, index) => {
                // Different background colors for bento effect
                const bgColors = [
                  'bg-gradient-to-br from-rose-50 to-pink-50',
                  'bg-gradient-to-br from-amber-50 to-orange-50',
                  'bg-gradient-to-br from-emerald-50 to-teal-50',
                  'bg-gradient-to-br from-violet-50 to-purple-50'
                ];
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                    className={`${bgColors[index]} p-12 min-h-[220px] relative group hover:brightness-105 transition-all duration-300`}
                  >
                    {/* Decorative element */}
                    <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-white/30 blur-2xl group-hover:scale-150 transition-transform duration-500" />
                    
                    <div className="flex flex-row items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <beneficiary.icon className="w-7 h-7" style={{ color: '#dc2626' }} />
                      </div>
                      <div className="flex-1 relative z-10">
                        <h3 className="text-xl font-bold text-gray-800 mb-3">
                          {beneficiary.title}
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {beneficiary.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="space-y-4">
              <Badge variant="outline" className="px-4 py-2 rounded-full">
                Features
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight">
                Powerful Tools
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Everything you need to create, learn, and explore kolam patterns with AI assistance.
              </p>
            </div>
            <div className="grid gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                >
                  <Card className="rounded-xl shadow-md hover:shadow-lg transition-shadow border-0 bg-white">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                          <feature.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-foreground mb-2">
                            {feature.title}
                          </h3>
                          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                            {feature.description}
                          </p>
                          <Button
                            variant="outline"
                            className="rounded-xl"
                            onClick={feature.action}
                          >
                            {feature.actionLabel}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Additional Features Grid */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Courses */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              <Card className="rounded-2xl border-0 shadow-lg bg-white/95 h-full hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="w-5 h-5 text-primary" />
                    Courses
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>Structured lessons that take you from Kolam basics to advanced mastery.</p>
                  <Button
                    variant="outline"
                    className="rounded-xl w-full justify-center"
                    onClick={() => onPageChange('courses')}
                  >
                    View courses
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Trace mode */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card className="rounded-2xl border-0 shadow-lg bg-white/95 h-full hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <PenTool className="w-5 h-5 text-primary" />
                    Trace mode
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>Practice drawing kolams directly on-screen with guided tracing flows.</p>
                  <Button
                    variant="outline"
                    className="rounded-xl w-full justify-center"
                    onClick={() => onPageChange('trace')}
                  >
                    Open Trace mode
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Accessibility & community */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            >
              <Card className="rounded-2xl border-0 shadow-lg bg-white/95 h-full hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Settings className="w-5 h-5 text-primary" />
                    Accessibility &amp; community
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Adjust accessibility &amp; language, then compare progress with friends in the
                    leaderboard.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      className="rounded-xl text-xs px-2"
                      onClick={() => onPageChange('accessibility')}
                    >
                      Accessibility
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl text-xs px-2"
                      onClick={() => onPageChange('dashboard')}
                    >
                      Leaderboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
                Ready to Create?
              </h2>
              <p className="text-lg text-muted-foreground">
                Join thousands of artists creating beautiful kolam patterns every day
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                variant="secondary"
                onClick={scrollToGenerators}
                className="rounded-xl px-8 py-6 text-lg"
              >
                Start Creating Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => onPageChange('guide')}
                className="rounded-xl px-8 py-6 text-lg bg-white border-white text-[#7a1f3d] hover:bg-gray-50"
              >
                Learn Basics
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;


