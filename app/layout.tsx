import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Content Amp Tool — BNB Chain LatAm',
  description: 'Generate on-brand content for BNB Chain LatAm channels',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
