import { VerificationVideo } from '@/components/video/verification-video';
import Link from 'next/link';

export const metadata = {
  title: 'Generate Code — Verification',
  description: 'Generate a verification code to unlock the introduction video.',
};

export default function GenerateCodePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="mb-10">
        <Link href="/" className="text-sm text-[#1a1a1a]/60 hover:text-[#1a1a1a] underline">
          ← Back to home
        </Link>
      </nav>
      <h1 className="text-4xl font-serif mb-2">Generate Code</h1>
      <p className="text-lg text-[#1a1a1a]/60 mb-10 max-w-2xl">
        Generate a verification code through the backend, then enter it to unlock the
        introduction video on the home page. Codes expire after 10 minutes and are
        single-use.
      </p>
      <div className="max-w-[600px]">
        <VerificationVideo src="/videos/intro.mp4" />
      </div>
    </div>
  );
}
