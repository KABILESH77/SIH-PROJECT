import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { motion } from 'motion/react';
import { supabaseAuth, supabase } from '../../services/supabase';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff, ArrowRight, Flower, CheckCircle } from 'lucide-react';
import KolamLoader from '../ui/kolam-loader';
import { ContentCard } from '../ui/content-card';

interface ResetPasswordPageProps {
  onPageChange: (page: string, data?: any) => void;
  token?: string | null;
}

const extractTokenFromPath = () => {
  const match = window.location.pathname.match(/\/reset-password\/(.+)/);
  return match && match[1] ? decodeURIComponent(match[1]) : null;
};

const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onPageChange, token: tokenProp = null }) => {
  const [resolvedToken, setResolvedToken] = useState<string | null>(tokenProp || extractTokenFromPath());
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isSessionValid, setIsSessionValid] = useState(false);

  useEffect(() => {
    // Check if user came from password reset email (Supabase handles this via URL hash)
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setIsSessionValid(true);
          setResolvedToken('valid'); // Supabase uses session, not token
        } else {
          const latestToken = tokenProp || extractTokenFromPath();
          setResolvedToken(latestToken);
          if (!latestToken) {
            setStatusMessage('Your reset link is missing or has expired. Please request a new email.');
          }
        }
      } catch (err) {
        setStatusMessage('Unable to verify reset link. Please request a new email.');
      }
    };
    
    checkSession();
  }, [tokenProp]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!resolvedToken && !isSessionValid) {
      setError('Invalid reset token');
      return;
    }

    setIsLoading(true);

    try {
      // Use Supabase to update password
      await supabaseAuth.updatePassword(password);
      setIsSuccess(true);
      toast.success('Password reset successful');
      // Sign out and redirect to login after 2 seconds
      await supabaseAuth.signOut();
      setTimeout(() => {
        window.history.replaceState({}, '', '/login');
        onPageChange('login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
      toast.error(err.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <Card className="w-full max-w-md rounded-2xl border-0 shadow-xl bg-white">
          <CardContent className="pt-6 pb-6">
            <div className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center"
              >
                <CheckCircle className="w-8 h-8 text-green-600" />
              </motion.div>
              <ContentCard
                title="Password Reset Successful!"
                content="Your password has been reset. Redirecting to login..."
                variant="small"
                align="center"
                className="mb-4"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md space-y-8 animate-kolam-fade relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center space-x-3">
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear", repeatType: "loop" }}
              className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center"
            >
              <Flower className="w-6 h-6 text-white" />
            </motion.div>
            <ContentCard
              title="Reset Password"
              subtitle="Enter your new password"
              variant="small"
              align="center"
              className="mb-0"
            />
          </div>
        </motion.div>

        {!resolvedToken && statusMessage && (
          <Alert className="rounded-2xl border-[#7a1f3d]/20 bg-white text-[#7a1f3d]">
            <AlertDescription>{statusMessage}</AlertDescription>
          </Alert>
        )}

        {/* Reset Password Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="rounded-2xl border-0 shadow-xl bg-white">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl text-center text-foreground">
                Create New Password
              </CardTitle>
              <p className="text-center text-muted-foreground text-sm">
                Please enter your new password below
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleResetPassword} className="space-y-4">
                {!resolvedToken && (
                  <Alert variant="destructive" className="rounded-2xl">
                    <AlertDescription>Please request a new reset email to continue.</AlertDescription>
                  </Alert>
                )}

                {/* New Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-foreground flex items-center space-x-2">
                    <Lock className="w-4 h-4" />
                    <span>New Password</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your new password (min. 6 characters)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rounded-xl border-border/50 focus:border-primary/50 transition-colors pr-10"
                      required
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Confirm Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-foreground flex items-center space-x-2">
                    <Lock className="w-4 h-4" />
                    <span>Confirm Password</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="rounded-xl border-border/50 focus:border-primary/50 transition-colors pr-10"
                      required
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <Alert variant="destructive" className="rounded-xl">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading || (!resolvedToken && !isSessionValid)}
                  className="w-full rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-[#b01a32] hover:to-[#35405f] transition-all duration-200 shadow-lg hover:shadow-xl"
                  size="lg"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Resetting Password...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Lock className="w-4 h-4" />
                      <span>Reset Password</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>

              {isLoading && <KolamLoader message="Resetting your password..." />}

              {/* Back to Login */}
              <div className="text-center pt-4">
                <Button
                  variant="ghost"
                  onClick={() => {
                    window.history.pushState({}, '', '/login');
                    onPageChange('login');
                  }}
                  className="text-sm text-muted-foreground hover:text-foreground"
                  disabled={isLoading}
                >
                  Back to Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
