export type PlatformKey = 'facebook' | 'instagram' | 'youtube' | 'x' | 'linkedin' | 'blog';

export interface Platform {
  key: PlatformKey;
  name: string;
  /** Solid brand colour, used for flow dots and hover glow. */
  color: string;
  /** Hover / tap label: what Repulsly publishes there. */
  tip: string;
}

export const platforms: Platform[] = [
  { key: 'facebook', name: 'Facebook', color: '#1877F2', tip: 'Reels' },
  { key: 'instagram', name: 'Instagram', color: '#DD2A7B', tip: 'Reels · Carousels' },
  { key: 'youtube', name: 'YouTube', color: '#FF0000', tip: 'Shorts' },
  { key: 'x', name: 'X', color: '#0F1419', tip: 'Threads' },
  { key: 'linkedin', name: 'LinkedIn', color: '#0A66C2', tip: 'Posts' },
  { key: 'blog', name: 'Blog', color: '#10B981', tip: 'Articles' },
];
