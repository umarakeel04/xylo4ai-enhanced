import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'XYLO4AI | AI for business', description: 'Explore AI agents for analytics, social media, websites and e-commerce.' };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
