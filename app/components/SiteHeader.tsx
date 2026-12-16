'use client';

import { useEffect, useRef, useState } from 'react';
import Brand from './Brand';

const navigation = [
  { id: 'top', href: '/#top', title: 'Home' },
  { id: 'about', href: '/#about', title: 'About' },
  { id: 'solutions', href: '/#solutions', title: 'Solutions' },
  { id: 'demo', href: '/#demo', title: 'Interactive demo' },
  { id: 'industries', href: '/#industries', title: 'Industries' },
  { id: 'process', href: '/#process', title: 'How it works' },
];
const contact = { id: 'contact', href: '/#contact', title: 'Contact Us' };
const sectionIds = [...navigation, contact].map(({ id }) => id);

/** The last section whose top edge has passed just under the sticky header. */
function sectionInView() {
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) return 'contact';
  let current = 'top';
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) current = id;
  }
  return current;
}

export default function SiteHeader() {
  const [active, setActive] = useState('top');
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty('transform', `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`);
      setScrolled(window.scrollY > 8);
      setActive(sectionInView());
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="header" data-scrolled={scrolled ? 'true' : 'false'}>
      <span className="scroll-progress" ref={bar} aria-hidden="true" />
      <div className="wrap nav">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          <div className="desktop-nav-links">
            {navigation.map(({ id, href, title }) => (
              <a key={id} href={href} aria-current={active === id ? 'location' : undefined}>{title}</a>
            ))}
          </div>
          <a className="button small desktop-cta" href={contact.href} aria-current={active === contact.id ? 'location' : undefined}>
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
            {[...navigation, contact].map(({ id, href, title }) => (
              <a key={id} href={href} onClick={closeMenu} aria-current={active === id ? 'location' : undefined}>
                {title}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
