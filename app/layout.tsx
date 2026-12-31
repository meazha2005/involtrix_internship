import type { Metadata } from 'next';
import Providers from '@/lib/providers';
import { BRAND } from '@/lib/brand';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: `${BRAND.fullName} Internship`,
  description: `Launch your tech & engineering career with ${BRAND.fullName}'s online internship program. Get real projects, mentorship, and a verifiable certificate.`,
  icons: {
    icon: BRAND.logoMark,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased bg-background text-foreground font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
