import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Mail, Flower, ArrowLeft, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { supabaseAuth } from '../../services/supabase';
import KolamLoader from '../ui/kolam-loader';
import { ContentCard } from '../ui/content-card';

interface ForgotPasswordPageProps {
  onPageChange: (page: string) => void;
}

const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onPageChange }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    try {
      await supabaseAuth.resetPassword(email.trim());
      setIsSent(true);
      toast.success('Password reset link has been sent to your email');
    } catch (err: any) {
      const message = err.message || 'Failed to send reset link';
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-10 flex items-center justify-center relative overflow-hidden">

      <div className="w-full max-w-lg space-y-8 animate-kolam-fade relative">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center space-y-3"
        >
          <div className="flex items-center justify-center space-x-3">
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
              className="w-12 h-12 bg-gradient-to-br from-[#7a1f3d] to-[#d9a441] rounded-full flex items-center justify-center shadow-lg shadow-[#7a1f3d]/25"
            >
              <Flower className="w-6 h-6 text-white" />
            </motion.div>
            <ContentCard
              title="Reset your password"
              content="Enter the email you used for Kolam AI. We will send you a sacred reset link to create a new password."
              variant="small"
              align="center"
              className="mb-0 max-w-md mx-auto"
            />
          </div>
        </motion.div>

        <Card className="bg-white border-gray-200 shadow-[0_30px_60px_rgba(122,31,61,0.14)]">
          <CardHeader className="pb-2 text-center space-y-2">
            <CardTitle className="text-2xl text-[#7a1f3d]">Send reset link</CardTitle>
            <p className="text-sm text-muted-foreground">We'll send a link that stays active for one hour.</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2 text-left">
                <Label htmlFor="forgot-email" className="flex items-center space-x-2 text-sm font-semibold text-[#7a1f3d]">
                  <Mail className="w-4 h-4" />
                  <span>Email address</span>
                </Label>
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={isSubmitting || isSent}
                  className="rounded-2xl border-[#7a1f3d]/20 focus-visible:ring-[#d9a441]/40"
                />
              </div>

              {error && (
                <Alert variant="destructive" className="rounded-2xl">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={isSubmitting || isSent}
                className="w-full rounded-2xl bg-gradient-to-r from-[#7a1f3d] to-[#d9a441] hover:from-[#6b1b35] hover:to-[#c69537] shadow-lg shadow-[#7a1f3d]/25"
              >
                {isSent ? (
                  <span>Link sent ✨</span>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <span>Send Reset Link</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </form>

            {isSubmitting && (
              <KolamLoader message="Sending sacred reset instructions..." />
            )}

            <div className="flex flex-col space-y-2 text-center">
              <Button
                type="button"
                variant="ghost"
                className="text-[#7a1f3d] hover:text-[#d9a441] flex items-center justify-center space-x-2"
                onClick={() => {
                  window.history.pushState({}, '', '/login');
                  onPageChange('login');
                }}
                disabled={isSubmitting}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Sign In</span>
              </Button>
            </div>

            {isSent && (
              <p className="text-xs text-muted-foreground text-center">
                Didn't get the email? Check spam or{' '}
                <button
                  className="text-[#7a1f3d] underline-offset-2 underline"
                  onClick={() => {
                    setEmail('');
                    setIsSent(false);
                    setError('');
                  }}
                >
                  send again
                </button>
                .
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

