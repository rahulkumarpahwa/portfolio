'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, Mail } from 'lucide-react';

interface OTPFormProps {
  email: string;
  onSubmit: (code: string) => void;
  onResend: () => void;
  loading?: boolean;
  error?: string;
  canResend?: boolean;
  resendSeconds?: number;
}

export function OTPVerificationForm({ email, onSubmit, onResend, loading = false, error, canResend = true, resendSeconds }: OTPFormProps) {
  const [code, setCode] = React.useState('');
  const [isVerifying, setIsVerifying] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    setIsVerifying(true);
    onSubmit(code);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
  };

  const handleResend = (e: React.MouseEvent) => {
    e.preventDefault();
    onResend();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-[#1a1a1a]/50" />
          <div>
            <p className="text-sm font-medium text-[#1a1a1a]">
              Check your email at <span className="font-mono text-[#1a1a1a]/80">{email}</span>
            </p>
            <p className="text-xs text-[#1a1a1a]/50">
              We&apos;ve sent a 6-digit verification code to this address.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#1a1a1a]">
            Verification code
          </label>
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={handleChange}
            placeholder="••••••"
            className="w-full px-4 py-3 rounded-md border border-border text-[#1a1a1a] bg-background focus:outline-none focus:ring-2 focus:ring-ring transition uppercase tracking-widest text-lg text-center"
            autoComplete="off"
            spellCheck={false}
            disabled={loading || isVerifying}
            required
          />
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4 border border-red-100">
            <div className="flex">
              <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResend}
            disabled={!canResend || loading}
          >
            {resendSeconds !== undefined && resendSeconds > 0 ? (
              <>
                <RefreshCw className="w-3 h-3 mr-1" /> Resend in {resendSeconds}s
              </>
            ) : (
              <>
                <RefreshCw className="w-3 h-3 mr-1" /> Resend code
              </>
            )}
          </Button>
          <Button
            type="submit"
            variant="default"
            size="sm"
            disabled={!code || loading || isVerifying}
          >
            {isVerifying ? 'Verifying…' : 'Verify'}
          </Button>
        </div>
      </div>
    </form>
  );
}
