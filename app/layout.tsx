import type {Metadata} from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'B2B2C Service Marketplace',
  description: 'Verified Local Services. Zero Noise.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[var(--bg)] text-[var(--zinc-900)] overflow-hidden h-screen flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
