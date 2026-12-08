import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { projects } from "@/features/projects/catalog";

const description = "Mobile applications, ventures and independent builds.";
export const metadata = pageMetadata("Projects", description, "/projects");

export default function ProjectsPage() {
  return (
    <Container className="page">
      <SectionHeading eyebrow="Work" title="Projects">
        <p>{description}</p>
      </SectionHeading>
      <ul className="project-list">
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={"/projects/" + project.slug}>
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
    </Container>
  );
}
