import { notFound } from "next/navigation";
import {
  ActionLink,
  Container,
  SectionHeading,
  Status,
  TextLink,
} from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { projects } from "@/features/projects/catalog";
import { ProjectCover, Screenshot } from "@/features/projects/project-cover";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
function resolveProject(slug: string) {
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  return project;
}
export async function generateMetadata({ params }: Props) {
  const { title, role, slug, research } = resolveProject((await params).slug);
  return pageMetadata(title, research?.summary ?? role, "/projects/" + slug);
}
export default async function ProjectPage({ params }: Props) {
  const { title, slug, role, status, description, url, research, media } = resolveProject(
    (await params).slug,
  );
  const preview = media?.captures?.desktop ?? media?.captures?.mobile;
  return (
    <Container className="page">
      <SectionHeading eyebrow="Project" title={title}>
        <p>{role}</p>
      </SectionHeading>
      {preview ? (
        <figure className="project-preview">
          <Screenshot image={preview} />
          <figcaption>Public website capture · <TextLink href={preview.sourceUrl}>Source website</TextLink> · <time dateTime={preview.capturedAt}>{preview.capturedAt.slice(0, 10)}</time></figcaption>
        </figure>
      ) : (
        <div className="project-preview"><ProjectCover slug={slug} title={title} category={research?.category ?? "Project"} /></div>
      )}
      <div className="prose">
        <Status>{status}</Status>
        <p>
          {research?.detail ?? description ??
            "Additional project details are pending owner review."}
        </p>
        {research?.contributions && <><h2>Confirmed contribution</h2><p>{research.contributions.join(" ")}</p></>}
        {research?.features && <><h2>Public website features</h2><p>{research.features.join(" · ")}</p></>}
        {url && (
          <p>
            <TextLink href={url}>Visit {title}</TextLink>
          </p>
        )}
        <ActionLink href="/projects" className="button-secondary">
          All projects
        </ActionLink>
      </div>
    </Container>
  );
}
