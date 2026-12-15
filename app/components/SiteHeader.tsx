'use client';

import { useRef, useSyncExternalStore } from 'react';
import Brand from './Brand';

const navigation = [
  { href: '/#top', title: 'Home' },
  { href: '/#about', title: 'About' },
  { href: '/#solutions', title: 'Solutions' },
  { href: '/#demo', title: 'Interactive demo' },
  { href: '/#industries', title: 'Industries' },
];
const contact = { href: '/#contact', title: 'Contact Us' };

function subscribeToHash(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function currentSection() {
  const { pathname, hash } = window.location;
  if (pathname !== '/') return '';
  if (hash.startsWith('#demo-')) return '/#demo';
  if (hash === '#lets-talk') return contact.href;
  return `/${hash || '#top'}`;
}

export default function SiteHeader() {
  const activeSection = useSyncExternalStore(subscribeToHash, currentSection, () => '/#top');
  const menu = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="header">
      <div className="wrap nav">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          <div className="desktop-nav-links">
            {navigation.map(({ href, title }) => (
              <a key={href} href={href} aria-current={activeSection === href ? 'location' : undefined}>{title}</a>
            ))}
          </div>
          <a className="button small desktop-cta" href={contact.href} aria-current={activeSection === contact.href ? 'location' : undefined}>
            {contact.title} <span className="arrow-icon" aria-hidden="true" />
          </a>
        </nav>
        <details
          className="mobile-nav"
          ref={menu}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && menu.current?.open) {
              closeMenu();
              menu.current.querySelector('summary')?.focus();
            }
          }}
        >
          <summary>Menu <span className="menu-icon" aria-hidden="true" /></summary>
          <nav aria-label="Mobile navigation">
            {[...navigation, contact].map(({ href, title }) => (
              <a key={href} href={href} onClick={closeMenu} aria-current={activeSection === href ? 'location' : undefined}>
                {title}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
