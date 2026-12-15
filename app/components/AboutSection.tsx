import Image from 'next/image';
import styles from './AboutSection.module.css';

export default function AboutSection() {
  return (
    <section className={`wrap section ${styles.intro}`} id="about" aria-labelledby="about-heading">
      <div>
        <h2 id="about-heading">About XYLO4AI</h2>
        <p className="intro">
          XYLO4AI builds AI agents that help teams get answers from business data, automate routine work, and support customers.
        </p>
        <div className="actions">
          <a className="button" href="#solutions">
            Explore solutions <span className="arrow-icon" aria-hidden="true" />
          </a>
          <a className="button secondary" href="#contact">Contact Us</a>
        </div>
      </div>

      <div className={styles.visual}>
        <Image src="/solutions/website-chat.webp" width={768} height={512} alt="" unoptimized />
      </div>
    </section>
  );
}
