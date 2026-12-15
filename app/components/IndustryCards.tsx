import { industryModels } from '../visual-workflows';
import IllustratedCard from './IllustratedCard';
import ModelExplorer from './ModelExplorer';
import ScrollCardGrid from './ScrollCardGrid';
import styles from './IllustratedCards.module.css';

export default function IndustryCards() {
  return (
    <>
      <ModelExplorer title="Explore industry workflows in 3D" models={industryModels} />
      <ScrollCardGrid className={styles.industryGrid}>
        {industryModels.map(({ id, name, description }) => (
          <IllustratedCard
            key={id}
            id={id}
            variant="industry"
            title={name}
            description={description}
            image={{ src: `/industries/${id}.webp`, width: 768, height: 340 }}
          />
        ))}
      </ScrollCardGrid>
    </>
  );
}
