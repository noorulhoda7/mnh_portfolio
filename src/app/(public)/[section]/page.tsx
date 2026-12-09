import { notFound } from "next/navigation";
import {
  Container,
  EmptyState,
  SectionHeading,
  TextLink,
  ImageFrame,
} from "@/components/ui/primitives";
import { sections, type Section } from "@/config/routes";
import { pageMetadata } from "@/config/metadata";
import { contactLinks, owner } from "@/content/owner";

export const dynamicParams = false;
type Props = { params: Promise<{ section: string }> };

export function generateStaticParams() {
  return Object.entries(sections)
    .filter(([, info]) => !("identity" in info) && !("professional" in info))
    .map(([section]) => ({ section }));
}

function resolveSection(value: string): Section {
  if (
    !Object.hasOwn(sections, value) ||
    "identity" in sections[value as Section] ||
    "professional" in sections[value as Section]
  )
    notFound();
  return value as Section;
}

export async function generateMetadata({ params }: Props) {
  const section = resolveSection((await params).section);
  const info = sections[section];
  return pageMetadata(
    info.title,
    "pending" in info ? info.pending : info.title + " · " + owner.name,
    "/" + section,
    !("pending" in info),
  );
}

function ContactLinks() {
  return (
    <ul className="text-list">
      {contactLinks.map(({ label, href, detail }) => (
        <li key={label}>
          <TextLink href={href}>
            {detail ? label + " " + detail : label}
          </TextLink>
        </li>
      ))}
    </ul>
  );
}

function SectionContent({ section }: { section: Section }) {
  const info = sections[section];
  if ("pending" in info)
    return (
      <>
        <EmptyState title="Planned section">{info.pending}</EmptyState>
        {section === "gallery" && (
          <ImageFrame label="Owner photographs pending" />
        )}
      </>
    );

  switch (section) {
    case "connect":
    case "contact":
      return <ContactLinks />;
    case "privacy":
      return (
        <>
          <p>
            This foundation stores your theme preference in your browser. You
            can clear it through your browser’s site data settings.
          </p>
          <p>
            Site analytics, accounts and enquiry submissions are inactive.
            External sites apply their own privacy policies.
          </p>
        </>
      );
  }
}

export default async function SectionPage({ params }: Props) {
  const section = resolveSection((await params).section);
  const info = sections[section];
  return (
    <Container className="page">
      <SectionHeading eyebrow={info.group} title={info.title} />
      <div className="prose">
        <SectionContent section={section} />
      </div>
    </Container>
  );
}
