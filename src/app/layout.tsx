import type { Metadata } from 'next';
import ThemeProvider from '@/components/layout/theme-provider';
import { Header } from '@/components/navigation/header';
import { Footer } from '@/components/layout/footer';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rahul Kumar Pahwa',
  description: 'Personal portfolio of Rahul Kumar Pahwa — Full Stack Web Developer',
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || 'https://rahulkumarpahwa.me'),
  authors: [{ name: 'Rahul Kumar Pahwa' }],
  openGraph: {
    title: 'Rahul Kumar Pahwa',
    description: 'Personal portfolio of Rahul Kumar Pahwa — Full Stack Web Developer',
    type: 'website',
    url: 'https://rahulkumarpahwa.me',
    siteName: 'Rahul Kumar Pahwa',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rahul Kumar Pahwa',
    description: 'Personal portfolio of Rahul Kumar Pahwa — Full Stack Web Developer',
    creator: '@rahulkumarpahwa',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider defaultTheme="light">
          <Header />
          <main className="pt-16">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
