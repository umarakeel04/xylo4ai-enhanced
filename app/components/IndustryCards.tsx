import IllustratedCard from './IllustratedCard';
import type { SceneId } from './three/scenes';
import ScrollCardGrid from './ScrollCardGrid';
import styles from './IllustratedCards.module.css';

export const industries: { id: SceneId; name: string; description: string }[] = [
  {
    id: 'retail',
    name: 'Retail & e-commerce',
    description: 'Product discovery, order support, and marketing.',
  },
  {
    id: 'education',
    name: 'Education',
    description: 'Course guidance, student support, and enrollment inquiries.',
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    description: 'Appointment scheduling and routine patient support.',
  },
  {
    id: 'real-estate',
    name: 'Real estate',
    description: 'Lead qualification, property tours, and CRM follow-up.',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    description: 'Demand forecasting and inventory workflows.',
  },
  {
    id: 'financial-services',
    name: 'Financial services',
    description: 'Report automation and risk workflows.',
  },
];

export default function IndustryCards() {
  return (
    <ScrollCardGrid className={styles.industryGrid}>
      {industries.map(({ id, name, description }) => (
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
  );
}
