import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'XYLO4AI | AI agents for business',
  description: 'Explore XYLO4AI agents for analytics, social media, website chat, and e-commerce. Ask a demo agent a question and explore industry use cases.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
