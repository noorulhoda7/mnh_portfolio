import type { Project } from "./catalog";

export function TypographicCover({ project }: { project: Project }) {
  return (
    <div
      className="professional-cover"
      data-project={project.slug}
      aria-hidden="true"
    >
      <span>{project.research?.category ?? "Project"}</span>
      <strong>{project.title}</strong>
    </div>
  );
}
