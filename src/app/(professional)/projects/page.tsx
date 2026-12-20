import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { readProjects } from "@/features/cms/public-content";
import { ProjectUniverse } from "@/features/projects/universe";
import { ProfessionalLink } from "@/features/professional/editorial";

const description =
  "Explore ten projects across entrepreneurship, professional collaboration, independent development and academic work.";
export const metadata = pageMetadata(
  "Project Universe",
  description,
  "/projects",
);

export default async function ProjectsPage() {
  const projects = await readProjects();
  return (
    <Container className="page">
      <SectionHeading eyebrow="Projects" title="Project Universe">
        <p>
          {projects.length === 10
            ? description
            : "Explore published work across entrepreneurship, professional collaboration, independent development and academic work."}
        </p>
      </SectionHeading>
      <ProfessionalLink href="#all-projects">
        Browse the complete project list
      </ProfessionalLink>
      <ProjectUniverse projects={projects} />
      <section
        id="all-projects"
        className="project-directory"
        tabIndex={-1}
        aria-labelledby="project-directory-title"
      >
        <h2 id="project-directory-title">
          {projects.length === 10
            ? "All ten projects"
            : "All published projects"}
        </h2>
        <ul className="project-list">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={"/projects/" + project.slug} prefetch={false}>
                <span>
                  <strong>{project.title}</strong>
                  <small>{project.role}</small>
                </span>
                <span className="project-status">{project.status}</span>
                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
