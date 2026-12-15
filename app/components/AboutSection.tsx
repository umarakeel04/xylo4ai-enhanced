import { benefitModels } from '../visual-workflows';
import ModelExplorer from './ModelExplorer';
import styles from './AboutSection.module.css';

const benefits = {
  sales: {
    description: 'Capture and qualify leads around the clock so your team can focus on the most promising conversations.',
    example: 'A website agent answers product questions and collects the visitor’s needs so your sales team can follow up with context.',
  },
  workload: {
    description: 'Automate repetitive tasks and give your team more time for work that needs their judgment.',
    example: 'A social media agent drafts a week of posts for your team to review in one pass.',
  },
  growth: {
    description: 'Use automation to handle rising customer demand while keeping routine work manageable.',
    example: 'During a sale, an e-commerce agent answers product and shipping questions as more shoppers visit.',
  },
  decisions: {
    description: 'Spot trends in your business data and use predictive analytics to decide where to focus next.',
    example: 'An analytics agent compares monthly sales and shows which channel drove the biggest change.',
  },
} as const;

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
          {benefitModels.map(({ id, name }) => (
            <details className={`${styles.card} ${styles[id]}`} name="business-benefits" key={id}>
              <summary
                className={styles.summary}
                aria-labelledby={`benefit-${id}-title benefit-${id}-label`}
                aria-describedby={`benefit-${id}-description`}
              >
                <span className={styles.icon} aria-hidden="true">
                  <span className={id === 'growth' ? 'arrow-icon' : styles.glyph} />
                </span>
                <span className={styles.title} id={`benefit-${id}-title`}>{name}</span>
                <span className={styles.description} id={`benefit-${id}-description`}>{benefits[id].description}</span>
                <span className={styles.toggle} id={`benefit-${id}-label`}>
                  Workflow example <span className={styles.chevron} aria-hidden="true" />
                </span>
              </summary>
              <p className={styles.example}>{benefits[id].example}</p>
            </details>
          ))}
        </div>
        <ModelExplorer title="See the business outcomes in 3D" models={benefitModels} />
      </div>
    </section>
  );
}
