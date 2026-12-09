import {
  Container,
  SectionHeading,
  Status,
  TextLink,
} from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { ventures } from "@/content/professional";
import { projects } from "@/features/projects/catalog";
import { TypographicCover } from "@/features/projects/cover";
import {
  ProfessionalLedger,
  ProfessionalLink,
} from "@/features/professional/editorial";

const description =
  "Vekrion Technology, Sajdah and Shifting Wallah, from the owner’s motivations to each venture’s current status.";
export const metadata = pageMetadata("Ventures", description, "/ventures");

export default function Ventures() {
  return (
    <Container className="page">
      <SectionHeading eyebrow="Entrepreneurial work" title="Ventures">
        <p>{description}</p>
      </SectionHeading>
      <ProfessionalLedger>
        {ventures.map(({ slug, focus, motivation, objective }) => {
          const project = projects.find((entry) => entry.slug === slug)!;
          return (
            <article className="professional-split venture-record" key={slug}>
              <TypographicCover project={project} />
              <div className="professional-record">
                <p className="eyebrow">{focus}</p>
                <h2>{project.title}</h2>
                <p className="professional-role">{project.role}</p>
                <Status>{project.status}</Status>
                <p>{motivation}</p>
                {objective && <p>{objective}</p>}
                <div className="professional-links">
                  <ProfessionalLink href={"/projects/" + slug}>
                    Read {project.title} case study
                  </ProfessionalLink>
                  {project.url && (
                    <TextLink href={project.url}>
                      Visit {project.title}
                    </TextLink>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </ProfessionalLedger>
      <div className="professional-links">
        <ProfessionalLink href="/journey#vekrion-technology">
          The story behind Vekrion
        </ProfessionalLink>
        <ProfessionalLink href="/contact">
          Discuss a collaboration
        </ProfessionalLink>
      </div>
    </Container>
  );
}
