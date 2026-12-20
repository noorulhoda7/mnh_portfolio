import { Container, SectionHeading } from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { professionalCapabilities as fixtureCapabilities } from "@/content/professional";
import { publishedSection } from "@/features/cms/public-content";
import {
  ProfessionalLedger,
  ProfessionalLink,
} from "@/features/professional/editorial";

const description =
  "Mobile development, the development toolkit, academic foundations and business interests in context.";
export const metadata = pageMetadata(
  "Skills and Capabilities",
  description,
  "/skills",
);

export default async function Skills() {
  const professionalCapabilities = await publishedSection(
    "SKILLS",
    fixtureCapabilities,
  );
  return (
    <Container className="page">
      <SectionHeading
        eyebrow="Professional profile"
        title="Skills and capabilities"
      >
        <p>{description}</p>
      </SectionHeading>
      <ProfessionalLedger>
        {professionalCapabilities.map(({ title, context, body, items }) => (
          <section
            className="professional-split"
            key={title}
            aria-label={title}
          >
            <div>
              <p className="eyebrow">{context}</p>
              <h2>{title}</h2>
            </div>
            <div>
              <p>{body}</p>
              <ul className="professional-tags">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </ProfessionalLedger>
      <div className="professional-links">
        <ProfessionalLink href="/experience">
          Professional experience
        </ProfessionalLink>
        <ProfessionalLink href="/projects">Project Universe</ProfessionalLink>
      </div>
    </Container>
  );
}
