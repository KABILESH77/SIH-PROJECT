import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { motion, AnimatePresence } from 'motion/react';
import { useAccessibility } from '../context/AccessibilityContext';
import { ContentCard } from '../ui/content-card';
import WelcomePopup from '../ui/welcome-popup';
import { supabaseAuth } from '../../services/supabase';
import { toast } from 'sonner';
import kolamVideo from '../../../bg/Sikku_Kolam_Background_Video_Generation.mp4';
import { 
  Eye, 
  EyeOff, 
  ArrowRight, 
  User, 
  Lock, 
  Sparkles,
  ChevronRight,
  Flower,
  Mail,
  UserPlus,
  LogIn,
  QrCode
} from 'lucide-react';

interface LoginPageProps {
  onPageChange: (page: string) => void;
}

const kolamFacts = [
  {
    id: 1,
    text: "Kolam designs are drawn daily by women in front of their homes to welcome prosperity and ward off evil spirits."
  },
  {
    id: 2,
    text: "The patterns are made with rice flour, symbolizing sharing food with ants and birds as an act of compassion."
  },
  {
    id: 3,
    text: "Kolam designs date back thousands of years and are part of ancient South Indian traditions from the Indus Valley."
  },
  {
    id: 4,
    text: "Different festivals feature unique Kolam patterns that represent spiritual themes and seasonal celebrations."
  },
  {
    id: 5,
    text: "Traditional Kolam patterns follow mathematical principles and sacred geometry found in nature."
  },
  {
    id: 6,
    text: "The art form is passed down from grandmother to granddaughter, preserving cultural knowledge across generations."
  },
  {
    id: 7,
    text: "Kolam patterns are drawn without lifting the hand, symbolizing the continuity and interconnectedness of life."
  },
  {
    id: 8,
    text: "Each region in South India has distinctive Kolam styles - from Tamil Nadu's Pulli to Kerala's Poo Kolam."
  },
  {
    id: 9,
    text: "The early morning ritual of drawing Kolam is considered a form of meditation and spiritual practice."
  },
  {
    id: 10,
    text: "Kolam patterns are temporary art, swept away each day to symbolize the impermanence of beauty and life."
  }
];

const LoginPage: React.FC<LoginPageProps> = ({ onPageChange }) => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentFactIndex, setCurrentFactIndex] = useState(0);
  const [isSignUp, setIsSignUp] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const [authenticatedUsername, setAuthenticatedUsername] = useState('');
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  // Username validation
  const validateUsername = useCallback((username: string) => {
    if (!username.trim()) {
      setUsernameError('');
      return false;
    }
    
    if (username.length < 3) {
      setUsernameError('Username must be at least 3 characters long');
      return false;
    }
    
    if (username.length > 20) {
      setUsernameError('Username must be less than 20 characters');
      return false;
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setUsernameError('Username can only contain letters, numbers, and underscores');
      return false;
    }
    
    setUsernameError('');
    return true;
  }, []);

  // Handle username change with validation
  const handleUsernameChange = useCallback((value: string) => {
    setUsername(value);
    if (isSignUp && value.trim()) {
      validateUsername(value);
    } else {
      setUsernameError('');
    }
  }, [isSignUp, validateUsername]);

  const handleLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Basic validation
    if (isSignUp) {
      if (!email.trim() || !username.trim() || !password.trim()) {
        setError('Please fill in all fields');
        return;
      }
      
      if (!validateUsername(username)) {
        return;
      }
      
      if (password.length < 6) {
        setError('Password must be at least 6 characters long');
        return;
      }
      
      if (!/\S+@\S+\.\S+/.test(email)) {
        setError('Please enter a valid email address');
        return;
      }
    } else {
      if (!email.trim() || !password.trim()) {
        setError('Please enter both email and password');
        return;
      }
    }

    setIsLoading(true);
    
    try {
      if (isSignUp) {
        // Sign up with Supabase
        const data = await supabaseAuth.signUp(email, password, username);
        if (data.user) {
          setAuthenticatedUsername(username);
          localStorage.setItem('kolamUsername', username);
          localStorage.setItem('kolamUserId', data.user.id);
          toast.success('Account created successfully! Please check your email to verify your account.');
          setShowWelcomePopup(true);
        }
      } else {
        // Login with Supabase
        const data = await supabaseAuth.signIn(email, password);
        if (data.user) {
          const displayName = data.user.user_metadata?.username || data.user.email?.split('@')[0] || 'User';
          setAuthenticatedUsername(displayName);
          localStorage.setItem('kolamUsername', displayName);
          localStorage.setItem('kolamUserId', data.user.id);
          toast.success('Welcome back!');
          onPageChange('dashboard');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
      toast.error(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  }, [email, username, password, isSignUp, onPageChange, validateUsername]);

  const handleWelcomeComplete = useCallback(() => {
    setShowWelcomePopup(false);
    onPageChange('dashboard');
  }, [onPageChange]);

  const nextFact = useCallback(() => {
    setCurrentFactIndex(prev => (prev + 1) % kolamFacts.length);
  }, []);

  const currentFact = kolamFacts[currentFactIndex];

  // Auto-cycle facts every 15 seconds (reduced from 10 to prevent performance issues)
  useEffect(() => {
    const interval = setInterval(nextFact, 15000);
    return () => clearInterval(interval);
  }, [nextFact]);

  const navigateToForgotPassword = useCallback(() => {
    window.history.pushState({}, '', '/forgot-password');
    onPageChange('forgot-password');
  }, [onPageChange]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ zIndex: 0 }}
      >
        <source src={kolamVideo} type="video/mp4" />
      </video>
      
      {/* Dark overlay for better text readability */}
      <div 
        className="absolute inset-0" 
        style={{ 
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1 
        }} 
      />

      <div className="w-full max-w-md space-y-8 animate-kolam-fade relative" style={{ zIndex: 2 }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex flex-col items-center justify-center mb-4">
            <img 
              src="/assets/kolamist-square-logo.jpg" 
              alt="Kolamist Logo" 
              className="h-20 w-20 object-contain mb-2 rounded"
            />
            <h1 className="text-3xl font-bold" style={{ color: 'white' }}>Kolamist</h1>
          </div>
          <ContentCard
            title=""
            subtitle="Where Math Meets Magic, Every Morning!"
            content="Welcome to your journey through the sacred art of Kolam patterns"
            variant="small"
            align="center"
            className="mb-4 max-w-sm mx-auto"
          />
        </motion.div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="rounded-2xl border-0 shadow-xl bg-white">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl text-center text-foreground">
                {isSignUp ? 'Create Account' : 'Sign In'}
              </CardTitle>
              <p className="text-center text-muted-foreground">
                {isSignUp 
                  ? 'Join Kolamist and start your artistic journey' 
                  : 'Enter your credentials to access Kolamist'
                }
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email Field (for login) or Email + Username (for signup) */}
                {!isSignUp ? (
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground flex items-center space-x-2">
                      <Mail className="w-4 h-4" />
                      <span>Email</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="rounded-xl border-border/50 focus:border-primary/50 transition-colors"
                      required
                    />
                  </div>
                ) : (
                  <>
                    {/* Email Field (Sign Up Only) */}
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2"
                    >
                      <Label htmlFor="email" className="text-foreground flex items-center space-x-2">
                        <Mail className="w-4 h-4" />
                        <span>Email</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="rounded-xl border-border/50 focus:border-primary/50 transition-colors"
                        required={isSignUp}
                      />
                    </motion.div>
                    
                    {/* Username Field */}
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-foreground flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>Choose a username</span>
                      </Label>
                      <Input
                        id="username"
                        type="text"
                        placeholder="Choose a unique username"
                        value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        className="rounded-xl border-border/50 focus:border-primary/50 transition-colors"
                        required
                      />
                      {/* Username Error */}
                      <AnimatePresence>
                        {usernameError && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <p className="text-sm text-destructive">{usernameError}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </>
                )}

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-foreground flex items-center space-x-2">
                    <Lock className="w-4 h-4" />
                    <span>Password</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={isSignUp ? 'Create a strong password (min. 6 characters)' : 'Enter your password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rounded-xl border-border/50 focus:border-primary/50 transition-colors pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {!isSignUp && (
                    <div className="text-right">
                      <button
                        type="button"
                        className="text-xs font-semibold text-[#7a1f3d] hover:text-[#d9a441] transition-colors"
                        onClick={navigateToForgotPassword}
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Alert variant="destructive" className="rounded-xl">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading || (isSignUp && usernameError !== '')}
                  className="w-full rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-[#b01a32] hover:to-[#35405f] transition-all duration-200 shadow-lg hover:shadow-xl"
                  size="lg"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{isSignUp ? 'Creating Account...' : 'Signing In...'}</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                      <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>

              {/* More Options - QR Login */}
              {!isSignUp && (
                <div className="mt-4 text-center relative">
                  <button
                    type="button"
                    onClick={() => setShowMoreOptions(!showMoreOptions)}
                    onMouseEnter={() => setShowMoreOptions(true)}
                    onMouseLeave={() => setShowMoreOptions(false)}
                    className="text-sm text-[#7a1f3d] hover:text-[#d9a441] transition-colors cursor-pointer inline-flex items-center space-x-1 group"
                  >
                    <span className="group-hover:underline">More options</span>
                    <ChevronRight className={`w-3 h-3 transition-transform duration-200 ${showMoreOptions ? 'rotate-90' : ''}`} />
                  </button>

                  {/* Dropdown appears on hover or click */}
                  <AnimatePresence>
                    {showMoreOptions && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-1/2 -translate-x-1/2 mt-2 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-2 w-48 border border-gray-200 dark:border-gray-700 z-50"
                        onMouseEnter={() => setShowMoreOptions(true)}
                        onMouseLeave={() => setShowMoreOptions(false)}
                      >
                        <button
                          onClick={() => {
                            setShowMoreOptions(false);
                            window.history.pushState({}, '', '/qr/login');
                            onPageChange('qr-login');
                          }}
                          className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-red-50 hover:text-[#7a1f3d] transition-colors flex items-center space-x-2 text-foreground"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Login with QR</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Toggle Sign Up/Sign In */}
              <div className="text-center pt-2 space-y-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                    setUsernameError('');
                    setEmail('');
                    setUsername('');
                    setPassword('');
                  }}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {isSignUp 
                    ? 'Already have an account? Sign in' 
                    : "Don't have an account? Create one"
                  }
                </Button>
                
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Kolam Facts Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-lg text-foreground">
                <Sparkles className="w-5 h-5 text-accent" />
                <span>Did You Know?</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Fact Display */}
              <div className="min-h-[3rem] flex items-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentFact.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-foreground leading-relaxed"
                  >
                    {currentFact.text}
                  </motion.p>
                </AnimatePresence>
              </div>

              {/* Progress Indicators */}
              <div className="flex items-center justify-between">
                <div className="flex space-x-1">
                  {kolamFacts.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                        index === currentFactIndex ? 'bg-primary' : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>

                {/* Next Button */}
                <Button
                  onClick={nextFact}
                  variant="outline"
                  size="sm"
                  className="rounded-full hover:bg-red-50 hover:border-primary transition-colors group"
                  aria-label="Next fact"
                >
                  <span className="text-xs mr-1">Next</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </Button>
              </div>

              {/* Fact Counter */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  Fact {currentFactIndex + 1} of {kolamFacts.length}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-xs text-muted-foreground"
        >
          <p>© 2024 Kolamist. Preserving tradition through technology.</p>
        </motion.div>

        {/* Welcome Popup */}
        <WelcomePopup 
          isOpen={showWelcomePopup}
          onClose={handleWelcomeComplete}
          username={authenticatedUsername}
        />

      </div>
    </div>
  );
};

export default LoginPage;