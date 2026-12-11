'use client';

import { useRef } from 'react';
import Brand from './Brand';

const navigation = [
  { href: '#solutions', title: 'Solutions' },
  { href: '#demo', title: 'Interactive demo' },
  { href: '#industries', title: 'Industries' },
];

export default function SiteHeader() {
  const menu = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="header">
      <div className="wrap nav">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(({ href, title }) => <a key={href} href={href}>{title}</a>)}
        </nav>
        <a className="button small desktop-cta" href="#contact">
          Get in touch <span className="arrow-icon" aria-hidden="true" />
        </a>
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
            {navigation.map(({ href, title }) => (
              <a key={href} href={href} onClick={closeMenu}>{title}</a>
            ))}
            <a href="#contact" onClick={closeMenu}>Get in touch</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
