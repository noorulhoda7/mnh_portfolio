import { Container } from "@/components/ui/primitives";
import {
  approvedPortraits,
  interests as fixtureInterests,
} from "@/content/personal";
import { publishedSection } from "@/features/cms/public-content";
import {
  EditorialHeader,
  IdentityData,
  identityMetadata,
  PortraitPlate,
  ReadingLinks,
} from "@/features/identity/editorial";

const title = "Beyond the Work";
const description =
  "The interests that shape Mohammad Noorul Hoda’s life beyond engineering, including travel, reading, research and human connections.";
export const metadata = identityMetadata(title, description, "/interests");

export default async function Interests() {
  const interests = await publishedSection("INTERESTS", fixtureInterests);
  return (
    <>
      <IdentityData title={title} description={description} path="/interests" />
      <Container className="identity-hero interests-hero">
        <PortraitPlate
          kind={approvedPortraits.interests}
          caption="Mohammad Noorul Hoda"
        />
        <EditorialHeader label="Personal interests" title={title}>
          <p>
            What I’m curious about, what I want to learn and the kinds of
            conversations I’d like to have.
          </p>
        </EditorialHeader>
      </Container>
      <Container className="principle-ledger interest-ledger">
        {interests.map(({ title, body }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </Container>
      <ReadingLinks
        links={[
          { href: "/about", label: "About me" },
          { href: "/journal", label: "Journal preview" },
          { href: "/gallery", label: "Gallery preview" },
        ]}
      />
    </>
  );
}
