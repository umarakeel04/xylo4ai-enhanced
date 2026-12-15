import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { solutions } from '../solutions';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about XYLO4AI’s business AI agents for analytics, social media, website chat, and e-commerce.',
};

export default function AboutPage() {
  return (
    <>
      <section className={`wrap section ${styles.intro}`} aria-labelledby="about-heading">
        <div>
          <h1 id="about-heading">About XYLO4AI</h1>
          <p className="intro">
            XYLO4AI builds AI agents that help teams get answers from business data, automate routine work, and support customers.
          </p>
          <div className="actions">
            <Link className="button" href="/#solutions">
              Explore solutions <span className="arrow-icon" aria-hidden="true" />
            </Link>
            <Link className="button secondary" href="/contact">Contact Us</Link>
          </div>
        </div>

        <div className={styles.visual}>
          <Image src="/solutions/website-chat.webp" width={768} height={512} alt="" unoptimized />
        </div>
      </section>

      <section className={`wrap section ${styles.services}`} aria-labelledby="services-heading">
        <div className="section-head">
          <h2 id="services-heading">What we do</h2>
        </div>
        <ul className={styles.serviceGrid}>
          {solutions.map(({ id, name, description }) => (
            <li key={id}>
              <h3>{name}</h3>
              <p>{description}</p>
              <Link href={`/#demo-${id}`} aria-label={`Try the demo for ${name}`}>
                Try the demo <span className="arrow-icon" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
