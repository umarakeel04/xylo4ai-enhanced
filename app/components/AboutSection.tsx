import styles from './AboutSection.module.css';

const benefits = [
  {
    id: 'sales',
    title: 'More sales',
    description: 'Capture and qualify leads around the clock so your team can focus on the most promising conversations.',
  },
  {
    id: 'workload',
    title: 'Less workload',
    description: 'Automate repetitive tasks and give your team more time for work that needs their judgment.',
  },
  {
    id: 'growth',
    title: 'Faster growth',
    description: 'Use automation to handle rising customer demand while keeping routine work manageable.',
  },
  {
    id: 'decisions',
    title: 'Smarter decisions',
    description: 'Spot trends in your business data and use predictive analytics to decide where to focus next.',
  },
] as const;

export default function AboutSection() {
  return (
    <section className={styles.about} id="about" aria-labelledby="about-heading">
      <div className="wrap section">
        <div className={styles.intro}>
          <h2 id="about-heading">What XYLO4AI delivers</h2>
          <p className="intro">
            XYLO4AI designs and deploys AI systems that solve everyday business problems and scale as demand grows.
          </p>
        </div>

        <div className={styles.grid} id="benefits">
          {benefits.map(({ id, title, description }) => (
            <article className={`${styles.card} ${styles[id]}`} key={id}>
              <span className={styles.icon} aria-hidden="true">
                <span className={id === 'growth' ? 'arrow-icon' : styles.glyph} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>

        <div className={`actions ${styles.actions}`}>
          <a className="button" href="#solutions">
            Explore solutions <span className="arrow-icon" aria-hidden="true" />
          </a>
          <a className="button secondary" href="#contact">Contact Us</a>
        </div>
      </div>
    </section>
  );
}
