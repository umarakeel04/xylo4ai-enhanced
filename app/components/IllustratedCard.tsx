import Image from 'next/image';
import type { ReactNode } from 'react';
import styles from './IllustratedCards.module.css';

type IllustratedCardProps = {
  id: string;
  variant: 'solution' | 'industry';
  title: string;
  description: string;
  image: { src: string; width: number; height: number };
  children?: ReactNode;
};

export default function IllustratedCard({
  id,
  variant,
  title,
  description,
  image,
  children,
}: IllustratedCardProps) {
  return (
    <article className={styles.card} data-card={id} data-variant={variant}>
      <div className={styles.visual}>
        <Image {...image} alt="" unoptimized />
      </div>
      <div className={styles.content}>
        <h3>{title}</h3>
        <p>{description}</p>
        {children}
      </div>
    </article>
  );
}
