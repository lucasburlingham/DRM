import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DRM - Deacon Records Manager',
  description: 'Secure congregant records management',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
