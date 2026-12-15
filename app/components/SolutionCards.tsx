import { solutions } from '../solutions';
import { solutionSteps } from '../visual-workflows';
import IllustratedCard from './IllustratedCard';
import ModelExplorer from './ModelExplorer';
import ScrollCardGrid from './ScrollCardGrid';
import styles from './IllustratedCards.module.css';

export default function SolutionCards() {
  return (
    <>
      <ModelExplorer
        title="How each agent works in 3D"
        models={solutions.map(({ id, shortName, color }) => ({ id, name: shortName, color, steps: solutionSteps[id] }))}
      />
      <ScrollCardGrid>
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
      </ScrollCardGrid>
    </>
  );
}
