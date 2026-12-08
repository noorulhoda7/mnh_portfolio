import Link from "next/link";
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
import { contactLinks, emailHref, owner, story } from "@/content/owner";

export const dynamicParams = false;
type Props = { params: Promise<{ section: string }> };

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

function resolveSection(value: string): Section {
  if (!Object.hasOwn(sections, value)) notFound();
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
        {section === "recruiter" && (
          <p>
            For engineering opportunities,{" "}
            <TextLink href={emailHref}>email {owner.name}</TextLink> or{" "}
            <Link href="/projects">browse the project inventory</Link>.
          </p>
        )}
      </>
    );

  switch (section) {
    case "about":
      return (
        <>
          <p>
            {owner.identity}. Born and brought up in {owner.hometown}.
          </p>
          <h2>Education</h2>
          <p>
            {owner.education.degree}
            <br />
            {owner.education.institution}
            <br />
            {owner.education.years}
          </p>
        </>
      );
    case "journey":
      return story.map((paragraph) => <p key={paragraph}>{paragraph}</p>);
    case "experience":
      return (
        <p>
          Flutter Developer Intern at PetBasket, Flutter Developer on Angel Home
          Salon, and Founder & Developer at Vekrion Technology.{" "}
          <Link href="/projects">View the project inventory.</Link>
        </p>
      );
    case "ventures":
      return (
        <p>
          I founded{" "}
          <TextLink href={owner.links["Vekrion Technology"]}>
            {owner.company}
          </TextLink>{" "}
          to help local businesses grow digitally.
        </p>
      );
    case "philosophy":
      return (
        <>
          <blockquote>{owner.philosophy}</blockquote>
          <p>{story[2]}</p>
        </>
      );
    case "impact":
      return (
        <p>
          I aspire to help people in need and contribute positively to society.
          Verified impact stories will be published as they become available.
        </p>
      );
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
