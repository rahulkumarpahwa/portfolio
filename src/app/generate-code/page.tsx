import { ProtectedVideo } from '@/components/video/protected-video';
import Link from 'next/link';

export const metadata = {
  title: 'Video Verification — Rahul Kumar Pahwa',
  description: 'Verify your identity to access portfolio videos.',
};

export default function GenerateCodePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="mb-10">
        <Link href="/" className="text-sm text-[#1a1a1a]/60 hover:text-[#1a1a1a] underline">
          ← Back to home
        </Link>
      </nav>
      <h1 className="text-4xl font-serif mb-2">Video Verification</h1>
      <p className="text-lg text-[#1a1a1a]/60 mb-10 max-w-2xl">
        Verify your identity to access portfolio presentation videos. A verification
        code will be sent to your email address.
      </p>
      <div className="max-w-[600px]">
        <ProtectedVideo
          videoId="introduction"
          title="Personal Introduction"
          description="A brief personal introduction video."
        />
      </div>
    </div>
  );
}
