import React, { useState, Suspense, lazy } from 'react';
import Navigation from '@/components/layout/Navigation';
import FloatingKolamBot from '@/components/layout/FloatingKolamBot';
import KolamChatWidget from '@/components/ui/KolamChatWidget';
import GoogleTranslate from '@/components/ui/GoogleTranslate';
import { Toaster } from '@/components/ui/sonner';
import { AccessibilityProvider } from '@/components/context/AccessibilityContext';
import { TranslationProvider } from '@/components/context/TranslationContext';
import { supabase } from '@/services/supabase';
import { API_BASE_URL } from '@/config';

// Lazy load page components to improve performance
const HomePage = lazy(() => import('@/components/pages/HomePage'));
const ScanInferPage = lazy(() => import('@/components/pages/ScanInferPage'));
const GeneratorPage = lazy(() => import('@/components/pages/GeneratorPage'));
const SikkuKolamPage = lazy(() => import('@/components/pages/SikkuKolamPage'));
const KolamPatternGeneratorPage = lazy(() => import('@/components/pages/KolamPatternGeneratorPage'));
const AipanGeneratorPage = lazy(() => import('@/components/pages/AipanGeneratorPage'));
const HridayaKolamPage = lazy(() => import('@/components/pages/HridayaKolamPage'));
const MugguOtherTypesPage = lazy(() => import('@/components/pages/MugguOtherTypesPage'));
const MandalaArtPage = lazy(() => import('@/components/pages/MandalaArtPage'));
const ChowkpuranaKolamPage = lazy(() => import('@/components/pages/ChowkpuranaKolamPage'));
const AlponaGeneratorPage = lazy(() => import('@/components/pages/AlponaGeneratorPage'));
const AripanKolamPage = lazy(() => import('@/components/pages/AripanKolamPage'));
const JothiKolamPage = lazy(() => import('@/components/pages/JothiKolamPage'));
const SnakeRangavalliPage = lazy(() => import('@/components/pages/SnakeRangavalliPage'));
const RangavalliV1Page = lazy(() => import('@/components/pages/RangavalliV1Page'));
const TracePage = lazy(() => import('@/components/pages/TracePage'));
const StepGuidePage = lazy(() => import('@/components/pages/StepGuidePage'));
const CulturalMetadataPage = lazy(() => import('@/components/pages/CulturalMetadataPage'));
const AccessibilityPage = lazy(() => import('@/components/pages/AccessibilityPage'));
const KolamBotPage = lazy(() => import('@/components/pages/KolamBotPage'));
const DashboardPage = lazy(() => import('@/components/pages/Dashboard'));
const ProfilePage = lazy(() => import('@/components/pages/ProfilePage'));
const CoursesPage = lazy(() => import('@/components/pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('@/components/pages/CourseDetailPage'));
const LoginPage = lazy(() => import('@/components/pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/components/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/components/pages/ResetPasswordPage'));
const QRLogin = lazy(() => import('@/components/pages/QRLogin'));
const QRConfirm = lazy(() => import('@/components/pages/QRConfirm'));
const LandingPage = lazy(() => import('@/components/pages/LandingPage'));
const ARKolamPage = lazy(() => import('@/components/pages/ARKolamPage'));
const FieldStudyPage = lazy(() => import('@/components/pages/FieldStudyPage'));
const RecreatorPage = lazy(() => import('@/components/pages/RecreatorPage'));

// Loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
        <div className="w-4 h-4 bg-accent rounded-full animate-pulse"></div>
      </div>
      <p className="text-muted-foreground">Loading...</p>
    </div>
  </div>
);

// Error boundary component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4">Please refresh the page to try again.</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [patternData, setPatternData] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [resetToken, setResetToken] = useState<string | null>(null);

  // Load authentication state and handle deep links on mount
  React.useEffect(() => {
    const path = window.location.pathname;

    // Handle special routes first
    if (path.startsWith('/reset-password/')) {
      const tokenFromPath = decodeURIComponent(path.replace('/reset-password/', ''));
      setResetToken(tokenFromPath || null);
      setCurrentPage('reset-password');
      setIsAuthenticated(false);
      return;
    }

    if (path === '/forgot-password') {
      setCurrentPage('forgot-password');
      setIsAuthenticated(false);
      return;
    }

    if (path === '/home') {
      setCurrentPage('landing');
      setIsAuthenticated(false);
      return;
    }

    if (path === '/') {
      // Redirect root to dashboard - will check auth in checkSession
    }

    if (path === '/qr/login' || path === '/qr') {
      setCurrentPage('qr-login');
      setIsAuthenticated(false);
      return;
    }

    if (path.startsWith('/qr/confirm')) {
      setCurrentPage('qr-confirm');
      setIsAuthenticated(false);
      return;
    }

    // Check Supabase session for authentication
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // User is authenticated via Supabase
          const displayName = session.user.user_metadata?.username || 
                             session.user.email?.split('@')[0] || 
                             'User';
          setUsername(displayName);
          setIsAuthenticated(true);
          localStorage.setItem('kolamUsername', displayName);
          localStorage.setItem('kolamUserId', session.user.id);
          
          // Navigate to appropriate page
          if (path === '/courses') {
            setCurrentPage('courses');
          } else if (path === '/dashboard') {
            setCurrentPage('dashboard');
          } else if (path === '/profile') {
            setCurrentPage('profile');
          } else if (path === '/sikku-kolam') {
            setCurrentPage('sikku-kolam-generator');
          } else if (path === '/aipan-kolam') {
            setCurrentPage('aipan-generator');
          } else if (path === '/hridaya-kolam') {
            setCurrentPage('hridaya-generator');
          } else if (path === '/muggu-other-types') {
            setCurrentPage('muggu-other-types');
          } else if (path === '/mandala-kolam') {
            setCurrentPage('mandala-generator');
          } else if (path === '/chowkpurana-kolam') {
            setCurrentPage('chowkpurana-generator');
          } else if (path === '/alpona-kolam') {
            setCurrentPage('alpona-generator');
          } else if (path === '/aripan-kolam') {
            setCurrentPage('aripan-kolam');
          } else if (path === '/jothi-kolam') {
            setCurrentPage('jothi-kolam');
          } else if (path === '/snake-rangavalli') {
            setCurrentPage('snake-rangavalli');
          } else if (path === '/rangavalli-v1') {
            setCurrentPage('rangavalli-v1');
          } else if (path === '/scan-infer') {
            setCurrentPage('scan');
          } else if (path === '/recreator') {
            setCurrentPage('recreator');
          } else if (path === '/trace') {
            setCurrentPage('trace');
          } else if (path === '/cultural-metadata') {
            setCurrentPage('metadata');
          } else if (path === '/kolam-ar') {
            setCurrentPage('ar-kolam');
          } else {
            setCurrentPage('dashboard');
            window.history.replaceState({}, '', '/dashboard');
          }
        } else {
          // No Supabase session, check localStorage as fallback
          const storedUsername = localStorage.getItem('kolamUsername');
          const storedUserId = localStorage.getItem('kolamUserId');
          
          if (storedUsername && storedUserId) {
            // Try to restore from localStorage (for backwards compatibility)
            setUsername(storedUsername);
            setIsAuthenticated(true);
            if (path === '/courses') {
              setCurrentPage('courses');
            } else if (path === '/dashboard') {
              setCurrentPage('dashboard');
            } else if (path === '/profile') {
              setCurrentPage('profile');
            } else if (path === '/sikku-kolam') {
              setCurrentPage('sikku-kolam-generator');
            } else if (path === '/aipan-kolam') {
              setCurrentPage('aipan-generator');
            } else if (path === '/hridaya-kolam') {
              setCurrentPage('hridaya-generator');
            } else if (path === '/muggu-other-types') {
              setCurrentPage('muggu-other-types');
            } else if (path === '/mandala-kolam') {
              setCurrentPage('mandala-generator');
            } else if (path === '/chowkpurana-kolam') {
              setCurrentPage('chowkpurana-generator');
            } else if (path === '/alpona-kolam') {
              setCurrentPage('alpona-generator');
            } else if (path === '/aripan-kolam') {
              setCurrentPage('aripan-kolam');
            } else if (path === '/jothi-kolam') {
              setCurrentPage('jothi-kolam');
            } else if (path === '/snake-rangavalli') {
              setCurrentPage('snake-rangavalli');
            } else if (path === '/rangavalli-v1') {
              setCurrentPage('rangavalli-v1');
            } else if (path === '/scan-infer') {
              setCurrentPage('scan');
            } else if (path === '/recreator') {
              setCurrentPage('recreator');
            } else if (path === '/trace') {
              setCurrentPage('trace');
            } else if (path === '/cultural-metadata') {
              setCurrentPage('metadata');
            } else if (path === '/kolam-ar') {
              setCurrentPage('ar-kolam');
            } else {
              setCurrentPage('dashboard');
              window.history.replaceState({}, '', '/dashboard');
            }
          } else {
            // Not authenticated
            setCurrentPage('login');
            setIsAuthenticated(false);
            window.history.replaceState({}, '', '/login');
          }
        }
      } catch (error) {
        console.error('Session check failed:', error);
        setCurrentPage('login');
        setIsAuthenticated(false);
        window.history.replaceState({}, '', '/login');
      }
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const displayName = session.user.user_metadata?.username || 
                             session.user.email?.split('@')[0] || 
                             'User';
          setUsername(displayName);
          setIsAuthenticated(true);
          localStorage.setItem('kolamUsername', displayName);
          localStorage.setItem('kolamUserId', session.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUsername('');
          setIsAuthenticated(false);
          localStorage.removeItem('kolamUsername');
          localStorage.removeItem('kolamUserId');
          localStorage.removeItem('kolamToken');
          setCurrentPage('login');
          window.history.replaceState({}, '', '/login');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handlePageChange = React.useCallback((page: string, data?: any, options?: { skipHistory?: boolean }) => {
    const nextPatternData = data ?? null;
    const tokenForHistory = page === 'reset-password' ? (data?.token || resetToken) : null;

    setCurrentPage(page);
    setPatternData(nextPatternData);

    if (page === 'dashboard' && !isAuthenticated) {
      setIsAuthenticated(true);
      const storedUsername = localStorage.getItem('kolamUsername');
      if (storedUsername) {
        setUsername(storedUsername);
      }
    }
    
    if (page === 'login') {
      setIsAuthenticated(false);
      setUsername('');
      localStorage.removeItem('kolamUsername');
      localStorage.removeItem('kolamToken');
      localStorage.removeItem('kolamUserId');
      localStorage.removeItem('kolamRole');
    }

    if (page === 'reset-password') {
      if (data?.token) {
        setResetToken(data.token);
      }
      setIsAuthenticated(false);
    } else {
      setResetToken(null);
    }

    if (page === 'forgot-password') {
      setIsAuthenticated(false);
    }

    if (options?.skipHistory) {
      return;
    }

    switch (page) {
      case 'landing':
        window.history.pushState({}, '', '/home');
        break;
      case 'login':
        window.history.pushState({}, '', '/login');
        break;
      case 'forgot-password':
        window.history.pushState({}, '', '/forgot-password');
        break;
      case 'qr-login':
        window.history.pushState({}, '', '/qr/login');
        break;
      case 'qr-confirm':
        // URL already contains query params, don't modify
        break;
      case 'dashboard':
        window.history.pushState({}, '', '/dashboard');
        break;
      case 'profile':
        window.history.pushState({}, '', '/profile');
        break;
      case 'courses':
        window.history.pushState({}, '', '/courses');
        break;
      case 'sikku-kolam-generator':
        window.history.pushState({}, '', '/sikku-kolam');
        break;
      case 'kolam-pattern-generator':
        window.history.pushState({}, '', '/kolam-pattern-generator');
        break;
      case 'aipan-generator':
        window.history.pushState({}, '', '/aipan-kolam');
        break;
      case 'hridaya-generator':
        window.history.pushState({}, '', '/hridaya-kolam');
        break;
      case 'muggu-other-types':
        window.history.pushState({}, '', '/muggu-other-types');
        break;
      case 'mandala-generator':
        window.history.pushState({}, '', '/mandala-kolam');
        break;
      case 'chowkpurana-generator':
        window.history.pushState({}, '', '/chowkpurana-kolam');
        break;
      case 'alpona-generator':
        window.history.pushState({}, '', '/alpona-kolam');
        break;
      case 'aripan-kolam':
        window.history.pushState({}, '', '/aripan-kolam');
        break;
      case 'jothi-kolam':
        window.history.pushState({}, '', '/jothi-kolam');
        break;
      case 'snake-rangavalli':
        window.history.pushState({}, '', '/snake-rangavalli');
        break;
      case 'rangavalli-v1':
        window.history.pushState({}, '', '/rangavalli-v1');
        break;
      case 'scan':
        window.history.pushState({}, '', '/scan-infer');
        break;
      case 'recreator':
        window.history.pushState({}, '', '/recreator');
        break;
      case 'trace':
        window.history.pushState({}, '', '/trace');
        break;
      case 'metadata':
        window.history.pushState({}, '', '/cultural-metadata');
        break;
      case 'ar-kolam':
        window.history.pushState({}, '', '/kolam-ar');
        break;
      case 'reset-password':
        if (tokenForHistory) {
          window.history.pushState({}, '', `/reset-password/${encodeURIComponent(tokenForHistory)}`);
        }
        break;
      default:
        break;
    }
  }, [isAuthenticated, resetToken]);

  const renderCurrentPage = React.useCallback(() => {
    const pageProps: any = { onPageChange: handlePageChange, username };
    
    switch (currentPage) {
      case 'landing':
        return <LandingPage {...pageProps} />;
      case 'login':
        return <LoginPage {...pageProps} />;
      case 'forgot-password':
        return <ForgotPasswordPage {...pageProps} />;
      case 'reset-password':
        return <ResetPasswordPage {...pageProps} token={resetToken} />;
      case 'qr-login':
        return <QRLogin />;
      case 'qr-confirm':
        return <QRConfirm />;
      case 'home':
      case 'dashboard':
        return <DashboardPage {...pageProps} />;
      case 'scan':
        return <ScanInferPage {...pageProps} />;
      case 'recreator':
        return <RecreatorPage />;
      case 'generator':
        return <GeneratorPage {...({ preloadedPattern: patternData, username } as any)} />;
      case 'sikku-kolam-generator':
        return <SikkuKolamPage {...pageProps} />;
      case 'kolam-pattern-generator':
        return <KolamPatternGeneratorPage {...pageProps} />;
      case 'aipan-generator':
        return <AipanGeneratorPage {...pageProps} />;
      case 'hridaya-generator':
        return <HridayaKolamPage {...pageProps} />;
      case 'muggu-other-types':
        return <MugguOtherTypesPage {...pageProps} />;
      case 'mandala-generator':
        return <MandalaArtPage {...pageProps} />;
      case 'chowkpurana-generator':
        return <ChowkpuranaKolamPage {...pageProps} />;
      case 'alpona-generator':
        return <AlponaGeneratorPage {...pageProps} />;
      case 'aripan-kolam':
        return <AripanKolamPage />;
      case 'jothi-kolam':
        return <JothiKolamPage />;
      case 'snake-rangavalli':
        return <SnakeRangavalliPage {...pageProps} />;
      case 'rangavalli-v1':
        return <RangavalliV1Page {...pageProps} />;
      case 'trace':
        return <TracePage {...pageProps} />;
      case 'guide':
        return <StepGuidePage {...pageProps} />;
      case 'metadata':
        return <CulturalMetadataPage {...({ patternData, username } as any)} />;
      case 'ar-kolam':
        return <ARKolamPage {...pageProps} />;
      case 'accessibility':
        return <AccessibilityPage {...({ username } as any)} />;
      case 'bot':
        return <KolamBotPage username={username} />;
      case 'profile':
        return <ProfilePage username={username} />;
      case 'courses':
        return <CoursesPage {...pageProps} />;
      case 'course-detail':
        return <CourseDetailPage {...({ courseData: patternData, onPageChange: handlePageChange } as any)} />;
      case 'field-study':
        return <FieldStudyPage {...pageProps} />;
      default:
        return <LandingPage {...pageProps} />;
    }
  }, [currentPage, patternData, handlePageChange, username]);

  return (
    <ErrorBoundary>
      <AccessibilityProvider>
        <TranslationProvider>
          {currentPage === 'landing' ? (
            // Landing page has its own styling, no video background
            <div>
              <Suspense fallback={<PageLoader />}>
                {renderCurrentPage()}
              </Suspense>
              <GoogleTranslate />
              <Toaster />
            </div>
          ) : (
            <div style={{ backgroundColor: '#faf8f5', minHeight: '100vh' }}>
              {isAuthenticated && <Navigation currentPage={currentPage} onPageChange={(page: string) => handlePageChange(page)} />}
              <main>
                <Suspense fallback={<PageLoader />}>
                  {renderCurrentPage()}
                </Suspense>
              </main>
              {isAuthenticated && <KolamChatWidget apiBaseUrl={API_BASE_URL} />}
              <GoogleTranslate />
              <Toaster />
            </div>
          )}
        </TranslationProvider>
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}