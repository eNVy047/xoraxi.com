import type { Metadata } from 'next';
import { Geist, Geist_Mono, Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import ScrollProvider from '@/components/ScrollProvider';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const playfairDisplay = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: 'XORAXI | Futuristic Interactive 3D Platform',
  description: 'Experience XORAXI - a premium futuristic workspace powered by artificial intelligence, real-time procedural 3D elements, and advanced hand gesture webcam controls.',
  openGraph: {
    title: 'XORAXI | Futuristic Interactive 3D Platform',
    description: 'Experience XORAXI - a premium futuristic workspace powered by artificial intelligence, real-time procedural 3D elements, and advanced hand gesture webcam controls.',
    type: 'website',
    url: 'https://xoraxi.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'XORAXI | Futuristic Interactive 3D Platform',
    description: 'Experience XORAXI - a premium futuristic workspace powered by artificial intelligence, real-time procedural 3D elements, and advanced hand gesture webcam controls.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#030303] text-white selection:bg-accent-orange selection:text-white">
        <ScrollProvider>
          {children}
        </ScrollProvider>
      </body>
    </html>
  );
}
