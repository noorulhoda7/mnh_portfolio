import { notFound } from "next/navigation";
import {
  Container,
  SectionHeading,
  Status,
  TextLink,
} from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { siteEnv } from "@/config/env";
import { internship } from "@/content/personal";
import { projectGroups } from "@/features/projects/catalog";
import { readProjects } from "@/features/cms/public-content";
import { TypographicCover } from "@/features/projects/cover";
import { ProfessionalLink } from "@/features/professional/editorial";

type Props = { params: Promise<{ slug: string }> };
// New and unpublished slugs must reflect their current state on the first request.
export const dynamic = "force-dynamic";

async function resolveProject(slug: string) {
  const projects = await readProjects();
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  return { project, projects };
}

export async function generateMetadata({ params }: Props) {
  const { project } = await resolveProject((await params).slug);
  const { title, role, slug, research, seoTitle, seoDescription } = project;
  return pageMetadata(
    seoTitle ?? title,
    seoDescription ?? research?.summary ?? role,
    "/projects/" + slug,
  );
}

const objectives: Readonly<Record<string, string | undefined>> = {
  janvritt: "Make local reporting and topical news discoverable in Hindi.",
  petbasket:
    "Present pet care products and services through a single public entry point.",
  "angel-home-salon":
    "Help visitors discover treatments and home salon services by city.",
  askmaa:
    "Help shoppers explore whole spices, compare pack sizes and find ideas for using them.",
  sajdah:
    "Help users keep track of daily prayers and review their consistency over time.",
  "vekrion-technology":
    "Help individuals and local businesses grow through accessible software and digital services.",
  "smart-campus-face-attendance":
    "Explore a computer vision approach to recording attendance in an academic setting.",
};

export default async function CaseStudy({ params }: Props) {
  const { project, projects } = await resolveProject((await params).slug);
  const { title, slug, role, status, description, url, research, group } =
    project;
  const objective = project.businessObjectives ?? objectives[slug];
  const related = projects
    .filter((candidate) => candidate.group === group && candidate.slug !== slug)
    .slice(0, 3);
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: research?.summary ?? role,
    ...(siteEnv.origin
      ? { url: new URL("/projects/" + slug, siteEnv.origin).href }
      : {}),
    about: { "@type": "Thing", name: title, ...(url ? { url } : {}) },
  };
  return (
    <Container className="page case-study">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
      />
      <ProfessionalLink href="/projects">All projects</ProfessionalLink>
      <div className="case-hero">
        <SectionHeading eyebrow={projectGroups[group]} title={title}>
          <p>{research?.summary ?? role}</p>
        </SectionHeading>
        <TypographicCover project={project} />
      </div>
      <div className="case-body">
        <aside className="case-facts" aria-label="Project facts">
          <dl>
            <div>
              <dt>Owner role</dt>
              <dd>{role}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <Status>{status}</Status>
              </dd>
            </div>
            {slug === "petbasket" && (
              <div>
                <dt>Internship</dt>
                <dd>{internship.period}</dd>
              </div>
            )}
            {research?.technologies?.length ? (
              <div>
                <dt>Verified technology</dt>
                <dd>{research.technologies.join(", ")}</dd>
              </div>
            ) : null}
          </dl>
          <div className="professional-links">
            {url && <TextLink href={url}>Visit {title}</TextLink>}
            {research?.repository && (
              <TextLink href={research.repository}>
                View {title} source repository
              </TextLink>
            )}
          </div>
        </aside>
        <div className="case-narrative">
          <section>
            <h2>Project overview</h2>
            <p>{research?.detail ?? description}</p>
          </section>
          {objective && (
            <section>
              <h2>Product objective</h2>
              <p>{objective}</p>
            </section>
          )}
          {research?.contributions?.length ? (
            <section>
              <h2>Confirmed contribution</h2>
              <p>{research.contributions.join(" ")}</p>
            </section>
          ) : null}
          {research?.features?.length ? (
            <section>
              <h2>Public website features</h2>
              <ul>
                {research.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {[
            ["Development approach", project.developmentApproach],
            ["Challenges and solutions", project.challenges],
            ["Learning outcomes", project.learningOutcomes],
          ].map(
            ([heading, body]) =>
              body && (
                <section key={heading}>
                  <h2>{heading}</h2>
                  <p>{body}</p>
                </section>
              ),
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="professional-chapter related-work">
          <h2>More in this category</h2>
          <ul>
            {related.map(({ slug, title }) => (
              <li key={slug}>
                <ProfessionalLink href={"/projects/" + slug}>
                  {title}
                </ProfessionalLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
