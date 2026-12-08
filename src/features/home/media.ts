export const portraits = {
  professional: {
    width: 1127,
    height: 1395,
    widths: [360, 480, 640, 768, 1120],
    alt: "Mohammad Noorul Hoda in a navy suit outdoors",
  },
  casual: {
    width: 1122,
    height: 1402,
    widths: [480, 768],
    alt: "Mohammad Noorul Hoda seated beside a laptop",
  },
} as const;

export type PortraitKind = keyof typeof portraits;

export function portraitUrl(kind: PortraitKind, width: number) {
  return `/images/personal/optimized/${kind}-${width}.webp`;
}
