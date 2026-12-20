import { Container } from "@/components/ui/primitives";
import {
  inspirations as fixtureInspirations,
  philosophy as fixturePhilosophy,
} from "@/content/personal";
import { publishedSection } from "@/features/cms/public-content";
import {
  EditorialHeader,
  IdentityData,
  identityMetadata,
  ReadingLinks,
} from "@/features/identity/editorial";

const title = "My Philosophy";
const description =
  "The principles and personal inspirations behind Mohammad Noorul Hoda’s approach to learning, entrepreneurship, leadership and humanity.";
export const metadata = identityMetadata(title, description, "/philosophy");

export default async function Philosophy() {
  const { inspirations, passages: philosophy } = await publishedSection(
    "PHILOSOPHY",
    {
      inspirations: fixtureInspirations,
      passages: fixturePhilosophy,
    },
  );
  return (
    <>
      <IdentityData
        title={title}
        description={description}
        path="/philosophy"
      />
      <Container className="identity-hero philosophy-hero">
        <EditorialHeader label="Personal principles" title={title}>
          <p>How I want to learn, build and work with other people.</p>
        </EditorialHeader>
        <p className="identity-manifesto">
          {philosophy.map(({ title }) => (
            <span key={title}>{title}</span>
          ))}
        </p>
      </Container>
      <Container className="principle-ledger">
        {philosophy.map(({ title, body }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </Container>
      <section
        className="identity-band identity-ink"
        aria-labelledby="inspirations-title"
      >
        <Container className="identity-split">
          <div>
            <p className="eyebrow">Personal inspirations</p>
            <h2 id="inspirations-title">People who inspire me.</h2>
          </div>
          <dl className="inspiration-list">
            {inspirations.map(({ title, body }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <ReadingLinks
        links={[
          { href: "/impact", label: "Humanity and impact" },
          { href: "/journey", label: "Roots to Horizons" },
        ]}
      />
    </>
  );
}
