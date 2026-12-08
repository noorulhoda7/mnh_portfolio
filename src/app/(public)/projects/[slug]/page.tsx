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
  const { title, role, slug } = resolveProject((await params).slug);
  return pageMetadata(title, role, "/projects/" + slug);
}
export default async function ProjectPage({ params }: Props) {
  const { title, role, status, description, url } = resolveProject(
    (await params).slug,
  );
  return (
    <Container className="page">
      <SectionHeading eyebrow="Project" title={title}>
        <p>{role}</p>
      </SectionHeading>
      <div className="prose">
        <Status>{status}</Status>
        <p>
          {description ??
            "Additional project details are pending owner review."}
        </p>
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
