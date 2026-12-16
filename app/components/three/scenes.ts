import type { SceneFactory } from './kit';
import { analytics, decisions, ecommerce, growth, sales, socialMedia, websiteChat, workload } from './scenes-business';
import { education, finance, globe, healthcare, manufacturing, realEstate, retail } from './scenes-industry';

/** Every 3D object on the page, keyed by the content it illustrates. */
export const scenes = {
  // solutions / demo agents
  analytics,
  'social-media': socialMedia,
  'website-chat': websiteChat,
  ecommerce,
  // "What XYLO4AI delivers"
  sales,
  workload,
  growth,
  decisions,
  // industries
  retail,
  education,
  healthcare,
  'real-estate': realEstate,
  manufacturing,
  'financial-services': finance,
  // contact
  globe,
} satisfies Record<string, SceneFactory>;

export type SceneId = keyof typeof scenes;
