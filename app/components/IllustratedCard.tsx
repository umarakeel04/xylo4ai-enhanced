import Image from 'next/image';
import type { ReactNode } from 'react';
import Scene3D from './Scene3D';
import type { SceneId } from './three/scenes';
import { sceneAccent } from './three/meta';
import styles from './IllustratedCards.module.css';

type IllustratedCardProps = {
  id: SceneId;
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
    <article className={styles.card} data-card={id} data-variant={variant} data-scene-host data-spotlight>
      <div className={styles.visual}>
        {/* The 2D illustration is the fallback; the interactive 3D object replaces it once WebGL is ready. */}
        <Scene3D scene={id} accent={sceneAccent[id]} fallback={<Image {...image} alt="" unoptimized />} />
        <span className={styles.hint} aria-hidden="true">Drag to rotate</span>
      </div>
      <div className={styles.content}>
        <h3>{title}</h3>
        <p>{description}</p>
        {children}
      </div>
    </article>
  );
}
