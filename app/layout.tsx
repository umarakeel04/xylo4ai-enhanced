import type { Metadata, Viewport } from 'next';
import Footer from './components/Footer';
import PageEffects from './components/PageEffects';
import SiteHeader from './components/SiteHeader';
import './globals.css';

const description = 'Explore XYLO4AI agents for analytics, social media, website chat, and e-commerce. Ask a demo agent a question and explore industry use cases.';

export const metadata: Metadata = {
  title: 'XYLO4AI | AI agents for business',
  description,
  openGraph: { title: 'XYLO4AI | AI agents for business', description, type: 'website', siteName: 'XYLO4AI' },
  twitter: { card: 'summary', title: 'XYLO4AI | AI agents for business', description },
};

export const viewport: Viewport = { themeColor: '#0c1415', colorScheme: 'dark' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="site-shell" id="top">
          <a className="skip" href="#main">Skip to content</a>
          <SiteHeader />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
          <PageEffects />
        </div>
      </body>
    </html>
  );
}
