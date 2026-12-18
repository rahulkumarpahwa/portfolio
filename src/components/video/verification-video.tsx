'use client';

import * as React from 'react';
import { Play, RefreshCw, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

interface VerificationVideoProps {
  src?: string;
}

export function VerificationVideo({ src = '/videos/intro.mp4' }: VerificationVideoProps) {
  const [status, setStatus] = React.useState<'idle' | 'generating' | 'entering' | 'verifying' | 'verified' | 'error'>('idle');
  const [code, setCode] = React.useState('');
  const [generatedCode, setGeneratedCode] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [played, setPlayed] = React.useState(false);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const generateCode = async () => {
    setError(null);
    setStatus('generating');
    try {
      const res = await fetch('/api/code/generate', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.code) throw new Error(data.error || 'Failed to generate code');
      setGeneratedCode(data.code);
      setStatus('entering');
    } catch {
      setStatus('error');
      setError('Unable to generate a verification code. Try again later.');
    }
  };

  const verifyCode = async () => {
    if (!code) return;
    setStatus('verifying');
    setError(null);
    try {
      const res = await fetch('/api/code/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setStatus('entering');
        setError(data.error || 'Invalid or expired code.');
        return;
      }
      setStatus('verified');
      setPlayed(true);
      setIsPlaying(true);
      videoRef.current?.play().catch(() => {
        setIsPlaying(false);
      });
    } catch {
      setStatus('entering');
      setError('Verification failed. Try again.');
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  const isGenerating = status === 'generating';
  const isVerifying = status === 'verifying';

  return (
    <section className="relative group">
      <div className="relative mx-auto max-w-[420px] aspect-square md:max-w-[520px] md:aspect-square lg:max-w-[640px] lg:aspect-square">
        <div className="relative w-full h-full rounded-full overflow-hidden border border-border shadow-lg">
          <video
            ref={videoRef}
            src={src}
            className="w-full h-full object-cover"
            autoPlay={isPlaying && played}
            muted
            playsInline
            onEnded={handleEnded}
            onError={() => setStatus('error')}
          />
          {!played && status !== 'verified' && (
            <div className="absolute inset-0 bg-[#1a1a1a]/60 flex flex-col items-center justify-center gap-4 text-white">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border border-white/20 backdrop-blur-sm">
                <Lock className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium">Verification required</h3>
              <p className="text-sm text-white/80 text-center max-w-xs">
                Generate and verify a code to play the introduction.
              </p>
            </div>
          )}
          {played && isPlaying && (
            <div className="absolute inset-0 flex items-end justify-center pb-8 pt-8">
              <div className="w-12 h-12 rounded-full bg-[#1a1a1a]/80 flex items-center justify-center border border-white/20 backdrop-blur-sm">
                <span className="text-[10px] font-mono text-white">● LIVE</span>
              </div>
            </div>
          )}
        </div>

        {!played && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-center gap-3">
            {status === 'idle' && (
              <Tooltip label="Generate a verification code" delay={0}>
                <Button variant="outline" size="lg" onClick={generateCode} disabled={isGenerating}>
                  {isGenerating ? 'Generating…' : <><Play className="w-4 h-4 mr-2" />Generate Code</>}
                </Button>
              </Tooltip>
            )}
            {status === 'entering' && generatedCode && (
              <>
                <div className="flex-1 min-w-[200px]">
                  <input
                    type="text"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Enter code"
                    className="w-full px-4 py-3 rounded-md border border-border text-[#1a1a1a] bg-background focus:outline-none focus:ring-2 focus:ring-ring transition uppercase tracking-widest text-lg text-center"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={isVerifying}
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Tooltip label="Copy generated code" delay={0}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCode ?? '');
                      }}
                      title="Copy code"
                    >
                      <span className="text-xs font-mono">{generatedCode}</span>
                    </Button>
                  </Tooltip>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={verifyCode}
                    disabled={!code || isVerifying}
                  >
                    {isVerifying ? 'Verifying…' : 'Verify'}
                  </Button>
                </div>
              </>
            )}
            {status === 'verified' && (
              <div className="flex items-center gap-2 text-xs font-medium text-[#1a1a1a]">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Verified — video ready
              </div>
            )}
            {status === 'error' && (
              <div className="flex items-center gap-2 text-xs font-medium text-red-600">
                <AlertCircle className="w-4 h-4" />
                {error}
                <Button variant="ghost" size="sm" onClick={() => { setStatus('idle'); setError(null); setGeneratedCode(null); }}>
                  <RefreshCw className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
