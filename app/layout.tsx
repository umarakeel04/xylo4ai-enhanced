import type { Metadata } from 'next';
import Brand from './components/Brand';
import SiteHeader from './components/SiteHeader';
import './globals.css';

export const metadata: Metadata = {
  title: 'XYLO4AI | AI agents for business',
  description: 'Explore XYLO4AI agents for analytics, social media, website chat, and e-commerce. Ask a demo agent a question and explore industry use cases.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="site-shell" id="top">
          <a className="skip" href="#main">Skip to content</a>
          <SiteHeader />
          <main id="main" tabIndex={-1}>{children}</main>
          <footer className="wrap footer">
            <div className="footer-brand">
              <Brand />
              <p>Independent website redesign for XYLO4AI</p>
            </div>
            <nav aria-label="Footer navigation">
              <a href="/#solutions">Solutions</a>
              <a href="/#demo">Demo</a>
              <a href="/#industries">Industries</a>
              <a href="https://xylo4ai.com/">Official website</a>
            </nav>
            <a className="back-to-top" href="#top">Back to top <span className="arrow-icon" aria-hidden="true" /></a>
          </footer>
        </div>
      </body>
    </html>
  );
}
