'use client';

import * as React from 'react';
import { Play, Volume2, VolumeOff, Expand, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VisitorRegistrationForm, VisitorFormData } from '@/components/video/visitor-registration-form';
import { OTPVerificationForm } from '@/components/video/otp-verification-form';

interface ProtectedVideoProps {
  videoId: string;
  title: string;
  description: string;
}

type VerificationStep = 'form' | 'otp' | 'verified' | 'error';

interface ProtectedVideoState {
  step: VerificationStep;
  otpEmail: string;
  loading: boolean;
  error: string | null;
  resendSeconds: number;
}

export function ProtectedVideo({ videoId, title, description }: ProtectedVideoProps) {
  const [state, setState] = React.useState<ProtectedVideoState>({
    step: 'form',
    otpEmail: '',
    loading: false,
    error: null,
    resendSeconds: 0,
  });
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [playbackURL, setPlaybackURL] = React.useState<string | null>(null);
  const [volume, setVolume] = React.useState(1);

  const startCountdown = () => {
    setState((prev) => ({ ...prev, resendSeconds: 60 }));
    const interval = setInterval(() => {
      setState((prev) => {
        if (prev.resendSeconds <= 0) {
          clearInterval(interval);
          return { ...prev, resendSeconds: 0 };
        }
        return { ...prev, resendSeconds: prev.resendSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  };

  React.useEffect(() => {
    return startCountdown();
  }, []);

  const handleRegistrationSubmit = async (data: VisitorFormData) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await fetch('/api/visitors/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: result.error || 'Registration failed',
        }));
        return;
      }
      setState((prev) => ({
        ...prev,
        loading: false,
        step: 'otp',
        otpEmail: data.email,
      }));
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: 'Registration failed. Try again.',
      }));
    }
  };

  const handleOTPSubmit = async (code: string) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await fetch('/api/verifications/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: state.otpEmail, code }),
      });
      const result = await res.json();
      if (!res.ok) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: result.error || 'Invalid code',
        }));
        return;
      }
      setState((prev) => ({ ...prev, loading: false, step: 'verified' }));
      await fetchPlaybackURL();
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: 'Verification failed. Try again.',
      }));
    }
  };

  const handleResend = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null, resendSeconds: 0 }));
    try {
      const res = await fetch('/api/verifications/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: state.otpEmail }),
      });
      const result = await res.json();
      if (!res.ok) {
        setState((prev) => ({ ...prev, loading: false, error: result.error || 'Resend failed' }));
        return;
      }
      setState((prev) => ({ ...prev, loading: false }));
      startCountdown();
    } catch {
      setState((prev) => ({ ...prev, loading: false, error: 'Resend failed. Try again.' }));
    }
  };

  const fetchPlaybackURL = async () => {
    try {
      const res = await fetch('/api/video/playback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId }),
      });
      if (!res.ok) {
        setState((prev) => ({
          ...prev,
          error: 'Failed to load video. Please verify again.',
        }));
        return;
      }
      const result = await res.json();
      setPlaybackURL(result.playbackURL);
    } catch {
      setState((prev) => ({ ...prev, error: 'Failed to load video.' }));
    }
  };

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleToggleVolume = () => {
    if (videoRef.current) {
      const newVolume = volume === 0 ? 1 : 0;
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
    }
  };

  const isLoading = state.loading;
  const canResend = state.resendSeconds <= 0;
  const showVideo = state.step === 'verified' && playbackURL !== null;
  const showVerification = state.step !== 'verified' || playbackURL === null;

  return (
    <section className="space-y-6 max-w-3xl mx-auto">
      {/* Video player (shown only after verification) */}
      {showVideo && (
        <div className="bg-background rounded-lg border border-border p-4 shadow-sm">
          <div className="relative aspect-video rounded-lg overflow-hidden bg-[#1a1a1a] mb-4">
            <video
              ref={videoRef}
              src={playbackURL!}
              className="w-full h-full"
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
            />
            {!isPlaying && (
              <button
                onClick={handlePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/50 transition"
                aria-label="Play video"
              >
                <Play className="w-12 h-12 text-white" />
              </button>
            )}
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button
                onClick={handleToggleVolume}
                className="p-2 rounded bg-black/50 text-white hover:bg-black/70 transition"
                aria-label={volume === 0 ? 'Unmute' : 'Mute'}
              >
                {volume === 0 ? <VolumeOff className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {}}
                className="p-2 rounded bg-black/50 text-white hover:bg-black/70 transition"
                aria-label="Fullscreen"
              >
                <Expand className="w-4 h-4" />
              </button>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-[#1a1a1a]">{title}</h3>
          <p className="text-sm text-[#1a1a1a]/60">{description}</p>
        </div>
      )}

      {/* Verification interface */}
      {showVerification && (
        <div className="bg-background rounded-lg border border-border p-6 shadow-sm">
          {state.step === 'form' && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <Lock className="w-6 h-6 text-[#1a1a1a]/60" />
                <h2 className="text-lg font-semibold text-[#1a1a1a]">Verification Required</h2>
              </div>
              <p className="text-[#1a1a1a]/70 mb-6">
                This video is available to verified visitors. Please provide your information to receive a verification code via email.
              </p>
              <VisitorRegistrationForm
                onSubmit={handleRegistrationSubmit}
                loading={isLoading}
                error={state.error ?? undefined}
              />
            </>
          )}

          {state.step === 'otp' && (
            <>
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <h2 className="text-lg font-semibold text-[#1a1a1a]">Verify Your Email</h2>
              </div>
              <p className="text-[#1a1a1a]/70 mb-6">
                A 6-digit verification code has been sent to your email. Enter it below to access the video.
              </p>
              <OTPVerificationForm
                email={state.otpEmail}
                onSubmit={handleOTPSubmit}
                onResend={handleResend}
                loading={isLoading}
                error={state.error ?? undefined}
                canResend={canResend}
                resendSeconds={state.resendSeconds}
              />
            </>
          )}

          {state.step === 'error' && (
            <div className="text-center py-10">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-[#1a1a1a] mb-2">Verification Failed</h3>
              <p className="text-[#1a1a1a]/60 mb-6">{state.error}</p>
              <Button
                variant="outline"
                onClick={() => setState((prev) => ({ ...prev, step: 'form', error: null }))}
              >
                Try Again
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
