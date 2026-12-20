import { Container, SectionHeading } from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { readProjects } from "@/features/cms/public-content";
import { PublishedAchievements } from "@/features/professional/achievements";
import {
  EducationRecord,
  EmploymentRecord,
  ProfessionalLedger,
  ProfessionalLink,
} from "@/features/professional/editorial";

const description =
  "Mohammad Noorul Hoda’s PetBasket Flutter internship, project contributions and education.";
export const metadata = pageMetadata("Experience", description, "/experience");

const projectExperience = [
  "angel-home-salon",
  "janvritt",
  "vekrion-technology",
];

export default async function Experience() {
  const projects = await readProjects();
  return (
    <Container className="page">
      <SectionHeading eyebrow="Professional profile" title="Experience">
        <p>{description}</p>
      </SectionHeading>
      <ProfessionalLedger>
        <section className="professional-split">
          <h2>Formal employment</h2>
          <div className="professional-record">
            <EmploymentRecord />
          </div>
        </section>
        <section className="professional-split">
          <h2>Project experience</h2>
          <div className="professional-stack">
            {projectExperience.map((slug) => {
              const project = projects.find((entry) => entry.slug === slug);
              if (!project) return null;
              return (
                <article key={slug}>
                  <h3>{project.title}</h3>
                  <p className="professional-role">{project.role}</p>
                  <p>{project.research?.contributions?.join(" ")}</p>
                  <ProfessionalLink href={"/projects/" + slug}>
                    Read {project.title} case study
                  </ProfessionalLink>
                </article>
              );
            })}
          </div>
        </section>
        <section className="professional-split">
          <h2>Education</h2>
          <div>
            <EducationRecord />
          </div>
        </section>
      </ProfessionalLedger>
      <PublishedAchievements />
      <div className="professional-links">
        <ProfessionalLink href="/skills">
          Skills and capabilities
        </ProfessionalLink>
        <ProfessionalLink href="/recruiter">Recruiter Mode</ProfessionalLink>
      </div>
    </Container>
  );
}
