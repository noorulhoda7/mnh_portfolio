import data from "./media-data.json";

export type ProjectScreenshot = {
  src: string;
  sourceUrl: string;
  caption: string;
  alt: string;
  capturedAt: string;
  width: number;
  height: number;
  bytes: number;
};

export type ProjectMedia = {
  metadata?: { title: string; description: string; language: string };
  captures?: Partial<Record<string, ProjectScreenshot>>;
  mobileLayout?: { viewport: number; documentWidth: number };
  failures?: { url: string; error: string }[];
  homepageFailure?: { url: string; attemptedAt: string; error: string };
};

export const projectMedia: Readonly<Record<string, ProjectMedia | undefined>> = data;
