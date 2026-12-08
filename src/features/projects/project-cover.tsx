import type { ProjectScreenshot } from "./media";
import "./project-media.css";

export function Screenshot({ image }: { image: ProjectScreenshot }) {
  // Captures are already compressed and served as static assets in Next.js and Workers.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" />;
}

type CoverProps = {
  slug: string;
  title: string;
  category: string;
  desktop?: ProjectScreenshot;
  mobile?: ProjectScreenshot;
};

export function ProjectCover({ slug, title, category, desktop, mobile }: CoverProps) {
  if (!desktop && !mobile) {
    return <div className="project-cover project-cover-type" data-project={slug}>
      <span>{category}</span><strong>{title}</strong>
    </div>;
  }
  const phoneFirst = slug === "sajdah";
  const paired = Boolean(mobile && desktop && ["petbasket", "angel-home-salon"].includes(slug));
  return <figure className="project-cover project-cover-media" data-project={slug} data-composition={phoneFirst ? "phone" : paired ? "paired" : "browser"}>
    <div className="capture-stage">
      {desktop && (!phoneFirst || !mobile) && <div className="capture-browser">
        <span className="capture-toolbar" aria-hidden="true"><i /><i /><i /></span>
        <Screenshot image={desktop} />
      </div>}
      {mobile && (phoneFirst || paired || !desktop) && <div className="capture-phone"><Screenshot image={mobile} /></div>}
    </div>
    <figcaption>Public website capture <span aria-hidden="true">·</span> {category}</figcaption>
  </figure>;
}
