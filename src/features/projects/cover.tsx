import type { Project } from "./catalog";

export function TypographicCover({ project }: { project: Project }) {
  return (
    <div
      className="professional-cover"
      data-project={project.slug}
      aria-hidden="true"
      style={
        project.palette && {
          background: project.palette.background,
          color: project.palette.foreground,
          borderInlineStartColor: project.palette.accent,
        }
      }
    >
      <span>{project.research?.category ?? "Project"}</span>
      <strong>{project.coverText ?? project.title}</strong>
    </div>
  );
}
