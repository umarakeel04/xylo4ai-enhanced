import { solutions } from '../solutions';
import IllustratedCard from './IllustratedCard';
import styles from './IllustratedCards.module.css';

export default function SolutionCards() {
  return (
    <div className={styles.grid}>
      {solutions.map(({ id, name, description, shortName }) => (
        <IllustratedCard
          key={id}
          id={id}
          variant="solution"
          title={name}
          description={description}
          image={{ src: `/solutions/${id}.webp`, width: 768, height: 512 }}
        >
          <a className={styles.action} href={`#demo-${id}`}>
            Try {shortName.toLowerCase()} <span className={styles.arrow} aria-hidden="true" />
          </a>
        </IllustratedCard>
      ))}
    </div>
  );
}
