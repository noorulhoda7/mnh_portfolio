import { Monogram } from "@/components/brand/mark";
import { portraits, portraitUrl, type PortraitKind } from "./media";
export function Portrait({
  kind,
  available,
  published,
}: {
  kind: PortraitKind;
  available: boolean;
  published?: { id: string; altText: string | null; position?: string } | null;
}) {
  const { alt, width, height, widths } = portraits[kind];
  const priority = kind === "professional";

  return (
    <div className={"portrait-frame portrait-" + kind}>
      {available || published ? (
        // The precompressed variants work directly as static Worker assets.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={
            published
              ? "/documents/editorial/" + published.id
              : portraitUrl(kind, 480)
          }
          srcSet={
            published
              ? undefined
              : widths
                  .map((size) => `${portraitUrl(kind, size)} ${size}w`)
                  .join(", ")
          }
          sizes={
            priority
              ? "(min-width: 90rem) 470px, (min-width: 48rem) 34vw, 85vw"
              : "(min-width: 64rem) 410px, (min-width: 48rem) 40vw, 88vw"
          }
          width={width}
          height={height}
          alt={published?.altText ?? alt}
          style={
            published?.position
              ? { objectPosition: published.position }
              : undefined
          }
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
        />
      ) : (
        <div className="portrait-fallback" aria-hidden="true">
          <Monogram />
        </div>
      )}
    </div>
  );
}
