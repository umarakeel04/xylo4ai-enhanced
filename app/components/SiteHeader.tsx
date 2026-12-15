'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import Brand from './Brand';

const navigation = [
  { href: '/', title: 'Home' },
  { href: '/about', title: 'About' },
  { href: '/#solutions', title: 'Solutions' },
  { href: '/#demo', title: 'Interactive demo' },
  { href: '/#industries', title: 'Industries' },
];
const contact = { href: '/contact', title: 'Contact Us' };

export default function SiteHeader() {
  const pathname = usePathname();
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
              <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{title}</Link>
            ))}
          </div>
          <Link className="button small desktop-cta" href={contact.href} aria-current={pathname === contact.href ? 'page' : undefined}>
            {contact.title} <span className="arrow-icon" aria-hidden="true" />
          </Link>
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
              <Link key={href} href={href} onClick={closeMenu} aria-current={pathname === href ? 'page' : undefined}>
                {title}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
