import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { siteEnv } from "@/config/env";
import { owner } from "@/content/owner";
import { Portrait } from "@/features/home/portrait";
import { publishedPortrait } from "@/features/cms/public-content";
import type { PortraitKind } from "@/features/home/media";

export function identityMetadata(
  title: string,
  description: string,
  path: string,
) {
  return pageMetadata(title, description, path);
}

export function IdentityData({
  title,
  description,
  path,
  profile = false,
}: {
  title: string;
  description: string;
  path: string;
  profile?: boolean;
}) {
  const person = { "@type": "Person", name: owner.name };
  const data = {
    "@context": "https://schema.org",
    "@type": profile ? "ProfilePage" : "WebPage",
    name: title,
    description,
    ...(siteEnv.origin ? { url: new URL(path, siteEnv.origin).href } : {}),
    ...(profile
      ? {
          mainEntity: {
            ...person,
            homeLocation: { "@type": "Place", name: owner.hometown },
            alumniOf: {
              "@type": "CollegeOrUniversity",
              name: "ABES Engineering College",
            },
            sameAs: [owner.links.LinkedIn, owner.links.GitHub],
          },
        }
      : { about: person }),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function EditorialLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link prefetch={false} className="identity-link" href={href}>
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
}

export async function PortraitPlate({
  kind,
  caption,
}: {
  kind: PortraitKind;
  caption: string;
}) {
  const available =
    kind === "professional"
      ? process.env.MNH_PROFESSIONAL_PORTRAIT === "true"
      : process.env.MNH_CASUAL_PORTRAIT === "true";
  const portrait = await publishedPortrait(kind);
  return (
    <figure className="identity-portrait">
      <Portrait kind={kind} available={available} published={portrait} />
      <figcaption>{portrait?.caption ?? caption}</figcaption>
    </figure>
  );
}

export function EditorialHeader({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className="identity-heading">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <div className="identity-lede">{children}</div>
    </header>
  );
}

export function ReadingLinks({
  links,
}: {
  links: readonly { href: string; label: string }[];
}) {
  return (
    <Container className="identity-reading">
      <nav aria-label="Continue reading">
        <ul>
          {links.map(({ href, label }) => (
            <li key={href}>
              <EditorialLink href={href}>{label}</EditorialLink>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
