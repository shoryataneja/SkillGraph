import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SkillGraph — Team Skill Matrix',
  description: 'Interactive team skill matrix visualization',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="h-full">{children}</body>
    </html>
  );
}
