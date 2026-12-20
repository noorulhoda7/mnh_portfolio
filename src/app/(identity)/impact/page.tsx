import { Container, TextLink } from "@/components/ui/primitives";
import { impact as fixtureImpact } from "@/content/personal";
import { publishedSection } from "@/features/cms/public-content";
import {
  EditorialHeader,
  IdentityData,
  identityMetadata,
  ReadingLinks,
} from "@/features/identity/editorial";

const title = "Humanity and Impact";
const description =
  "Mohammad Noorul Hoda’s commitments to human dignity, accessible technology and meaningful collaboration.";
export const metadata = identityMetadata(title, description, "/impact");

export default async function Impact() {
  const impact = await publishedSection("IMPACT", fixtureImpact);
  return (
    <>
      <IdentityData title={title} description={description} path="/impact" />
      <div className="identity-ink impact-hero">
        <Container className="identity-hero">
          <EditorialHeader label="Personal commitments" title={title}>
            <p>{impact.statement}</p>
          </EditorialHeader>
        </Container>
      </div>
      <Container className="identity-split identity-chapter">
        <div>
          <p className="eyebrow">What I believe</p>
          <h2>Responsibility in practice.</h2>
        </div>
        <div className="impact-commitments">
          {impact.commitments.map(({ title, body }) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </Container>
      <section className="identity-band" aria-labelledby="initiatives-title">
        <Container className="identity-split">
          <h2 id="initiatives-title">Documented initiatives.</h2>
          {impact.documentedInitiatives.length ? (
            <ul className="identity-ruled">
              {impact.documentedInitiatives.map(
                ({ title, body, evidenceUrl }) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{body}</p>
                    <TextLink href={evidenceUrl}>Evidence for {title}</TextLink>
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p className="identity-lede">
              This space is reserved for future initiatives with evidence of the
              work and its outcomes.
            </p>
          )}
        </Container>
      </section>
      <ReadingLinks
        links={[
          { href: "/philosophy", label: "My philosophy" },
          { href: "/contact", label: "Discuss a collaboration" },
        ]}
      />
    </>
  );
}
