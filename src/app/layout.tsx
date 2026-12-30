import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SoundProvider } from '@/components/system';
import { siteMetadata } from './seo';
import './globals.css';

export const metadata: Metadata = siteMetadata;
export const viewport: Viewport = { themeColor: '#06090c', colorScheme: 'dark', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><SoundProvider>{children}</SoundProvider></body>
    </html>
  );
}
