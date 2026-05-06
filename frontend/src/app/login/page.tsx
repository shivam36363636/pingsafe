'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, Loader2, ArrowRight } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    try {
      const res = await api.post('/api/auth/google', {
        idToken: credentialResponse.credential,
      });
      
      setAuth(res.data.user, res.data.token);
      toast.success('Welcome to PingSafe!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to authenticate with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error('Google Sign-In failed');
  };

  const handleDevLogin = async () => {
    setLoading(true);
    try {
      const res = await api.post('/api/auth/dev-login');
      setAuth(res.data.user, res.data.token);
      toast.success('Bypassed with Dev Account');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error('Dev login failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-background">
      {/* Background effects */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-chart-2/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8 group">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <Shield className="w-7 h-7 text-primary-foreground" />
          </div>
          <span className="text-3xl font-extrabold tracking-tighter gradient-text">PingSafe</span>
        </Link>

        {/* Card */}
        <div className="glass rounded-[2rem] p-10 animate-slide-up text-center border-border/40 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2 tracking-tight">Sign In</h1>
          <p className="text-muted-foreground text-sm mb-10 leading-relaxed">
            Protect your privacy while staying reachable. Join the secure vehicle communication layer.
          </p>
          
          <div className="space-y-6">
            {loading ? (
              <div className="flex flex-col justify-center items-center h-12 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-xs text-muted-foreground animate-pulse">Authenticating...</p>
              </div>
            ) : (
              <>
                <div className="flex justify-center transform transition-transform hover:scale-[1.02]">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    useOneTap
                    theme="filled_blue"
                    shape="pill"
                    text="continue_with"
                    size="large"
                    width="100%"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/50" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground/60 font-medium tracking-widest">or</span>
                  </div>
                </div>

                <Button 
                  variant="ghost"
                  onClick={handleDevLogin}
                  className="w-full h-12 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-all border border-border/30"
                >
                  Enter with Dev Account <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </>
            )}
          </div>
        </div>

        <p className="text-center text-[10px] text-muted-foreground/50 mt-8 uppercase tracking-widest font-medium">
          Secure · Anonymous · QR Powered
        </p>
      </div>
    </div>
  );
}
