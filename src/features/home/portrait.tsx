import { Monogram } from "@/components/brand/mark";
import { portraits, portraitUrl, type PortraitKind } from "./media";

export function Portrait({
  kind,
  available,
}: {
  kind: PortraitKind;
  available: boolean;
}) {
  const { alt, width, height, widths } = portraits[kind];
  const priority = kind === "professional";

  return (
    <div className={"portrait-frame portrait-" + kind}>
      {available ? (
        // The precompressed variants work directly as static Worker assets.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={portraitUrl(kind, 480)}
          srcSet={widths
            .map((size) => `${portraitUrl(kind, size)} ${size}w`)
            .join(", ")}
          sizes={
            priority
              ? "(min-width: 90rem) 470px, (min-width: 48rem) 34vw, 85vw"
              : "(min-width: 64rem) 410px, (min-width: 48rem) 40vw, 88vw"
          }
          width={width}
          height={height}
          alt={alt}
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
