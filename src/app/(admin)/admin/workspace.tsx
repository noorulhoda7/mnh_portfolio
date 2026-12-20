import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import {
  adminNavigation,
  editorialSections,
  statusLabels,
} from "@/features/cms/admin-sections";
import { sectionSchemas, projectContent } from "@/features/cms/content-schema";
import {
  ContentEditor,
  type Field,
  type FormValue,
} from "@/features/cms/editor";
import { withDatabase } from "@/features/cms/database";
import { editorialMedia } from "@/features/cms/editorial-media";
import { saveEditorialDraft, saveProjectDraft } from "./content-actions";
import { PreviewValue, PublicationPanel } from "./publication-panel";

export function WorkspaceNav({ path }: { path: string }) {
  const links = adminNavigation.map((item) => (
    <Link
      key={item.path}
      href={item.path ? "/admin/" + item.path : "/admin"}
      prefetch={false}
      aria-current={path === item.path ? "page" : undefined}
    >
      {item.title}
    </Link>
  ));
  return (
    <>
      <nav className="cms-desktop-nav" aria-label="Administration">
        {links}
      </nav>
      <details className="cms-menu">
        <summary>Admin navigation</summary>
        <nav aria-label="Administration">{links}</nav>
      </details>
    </>
  );
}

export async function Overview({ database }: { database: string }) {
  const [projectCount, publishedCount, draftCount, journey, ventures, recent] =
    await withDatabase(database, (db) =>
      Promise.all([
        db.project.count(),
        db.project.count({ where: { status: "PUBLISHED" } }),
        db.project.count({ where: { draftId: { not: null } } }),
        db.contentEntry.findUnique({
          where: { domain_key: { domain: "JOURNEY", key: "main" } },
          include: { published: true },
        }),
        db.contentEntry.findUnique({
          where: { domain_key: { domain: "VENTURES", key: "main" } },
          include: { published: true },
        }),
        db.auditLog.findMany({
          take: 6,
          orderBy: { createdAt: "desc" },
          select: { id: true, action: true, entityType: true, createdAt: true },
        }),
      ]),
    );
  return (
    <>
      <h1>Owner workspace</h1>
      <dl className="cms-stats">
        {Object.entries({
          Projects: projectCount,
          "Published projects": publishedCount,
          "Project drafts": draftCount,
          "Journey chapters": Array.isArray(journey?.published?.payload)
            ? journey.published.payload.length
            : 0,
          Ventures: Array.isArray(ventures?.published?.payload)
            ? ventures.published.payload.length
            : 0,
        }).map(([label, count]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <div className="cms-buttons">
        <Link href="/admin/projects/new" prefetch={false}>
          Create project
        </Link>
        <Link href="/admin/profile" prefetch={false}>
          Edit profile
        </Link>
      </div>
      <h2>Recent activity</h2>
      <Events events={recent} />
    </>
  );
}

function Events({
  events,
}: {
  events: { id: string; action: string; entityType: string; createdAt: Date }[];
}) {
  return events.length ? (
    <ul className="cms-activity">
      {events.map((event) => (
        <li key={event.id}>
          <strong>
            {event.action.replaceAll(".", " ").replaceAll("_", " ")}
          </strong>
          {" · "}
          {event.entityType}
          {" · "}
          <time dateTime={event.createdAt.toISOString()}>
            {event.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
          </time>
        </li>
      ))}
    </ul>
  ) : (
    <p>No activity recorded.</p>
  );
}

export async function Activity({ database }: { database: string }) {
  const events = await withDatabase(database, (db) =>
    db.auditLog.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      select: { id: true, action: true, entityType: true, createdAt: true },
    }),
  );
  return (
    <>
      <h1>Activity</h1>
      <Events events={events} />
    </>
  );
}

export async function ProjectAdmin({
  database,
  slug,
  query,
  status,
  preview,
}: {
  database: string;
  slug?: string;
  query?: string;
  status?: string;
  preview?: string;
}) {
  if (slug) {
    const newProject = slug === "new";
    const result = newProject
      ? null
      : await withDatabase(database, (db) =>
          db.project.findUnique({
            where: { slug },
            include: {
              published: true,
              draft: true,
              revisions: {
                orderBy: { createdAt: "desc" },
                take: 25,
                select: { id: true, createdAt: true },
              },
            },
          }),
        );
    if (!newProject && !result) notFound();
    const revision = result?.draft ?? result?.published;
    const parsed = projectContent.safeParse(revision?.content);
    if (preview === "1" && parsed.success) {
      const { title, role, status, research, palette, coverText } = parsed.data;
      return (
        <>
          <Link href={"/admin/projects/" + slug} prefetch={false}>
            Back to editor
          </Link>
          <h1>Preview · {title}</h1>
          <div
            className="cms-cover"
            style={
              palette && {
                backgroundColor: palette.background,
                color: palette.foreground,
                borderColor: palette.accent,
              }
            }
          >
            <span>{research.category}</span>
            <strong>{coverText ?? title}</strong>
          </div>
          <p>
            {role} · {status}
          </p>
          <p>{research.summary}</p>
          <p>{research.detail}</p>
          <PreviewValue
            value={{
              contributions: research.contributions ?? [],
              features: research.features ?? [],
              technologies: research.technologies ?? [],
            }}
          />
        </>
      );
    }
    return (
      <>
        <h1>{newProject ? "Create project" : (revision?.title ?? slug)}</h1>
        {result && (
          <p>
            {statusLabels[result.status]}
            {result.draftId ? " · Draft edits" : ""}. Existing project addresses
            remain stable.
          </p>
        )}
        <ContentEditor
          key={revision?.id ?? "new"}
          title="Project details"
          schema={z.toJSONSchema(projectContent, { io: "input" }) as Field}
          initial={
            parsed.success
              ? ({
                  ...parsed.data,
                  position: parsed.data.position ?? result?.position ?? 0,
                } as FormValue)
              : undefined
          }
          verificationNotes={revision?.verificationNotes ?? ""}
          action={saveProjectDraft.bind(
            null,
            newProject ? null : slug,
            revision?.id ?? null,
          )}
        />
        {result && revision && (
          <PublicationPanel
            target={{ type: "project", slug }}
            status={result.status}
            revisionId={revision.id}
            revisions={result.revisions}
            preview={"/admin/projects/" + slug + "?preview=1"}
          />
        )}
      </>
    );
  }
  const selected =
    status === "DRAFT" || status === "PUBLISHED" || status === "ARCHIVED"
      ? status
      : undefined;
  const term = query?.slice(0, 100).trim();
  const projects = await withDatabase(database, (db) =>
    db.project.findMany({
      where: {
        status: selected,
        ...(term
          ? {
              OR: [
                { slug: { contains: term, mode: "insensitive" } },
                { draft: { title: { contains: term, mode: "insensitive" } } },
                {
                  published: { title: { contains: term, mode: "insensitive" } },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ position: "asc" }, { slug: "asc" }],
      take: 100,
      select: {
        id: true,
        slug: true,
        status: true,
        draft: { select: { title: true } },
        published: { select: { title: true } },
      },
    }),
  );
  return (
    <>
      <h1>Projects</h1>
      <Link href="/admin/projects/new" prefetch={false}>
        Create project
      </Link>
      <form method="get" action="/admin/projects" className="cms-search">
        <label>
          Search{" "}
          <input name="q" type="search" defaultValue={term} maxLength={100} />
        </label>
        <label>
          Status{" "}
          <select name="status" defaultValue={selected ?? ""}>
            <option value="">All statuses</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Filter</button>
      </form>
      {projects.length > 0 ? (
        <div className="cms-table">
          <table>
            <caption className="sr-only">Managed projects</caption>
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <th scope="row">
                    <Link
                      href={"/admin/projects/" + project.slug}
                      prefetch={false}
                    >
                      {project.draft?.title ??
                        project.published?.title ??
                        project.slug}
                    </Link>
                  </th>
                  <td>
                    {statusLabels[project.status]}
                    {project.status === "PUBLISHED" &&
                      project.draft &&
                      " · Draft edits"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No projects match this filter.</p>
      )}
    </>
  );
}

export async function SectionEditor({
  database,
  module,
  preview,
}: {
  database: string;
  module: keyof typeof editorialSections;
  preview?: string;
}) {
  const section = editorialSections[module];
  const library =
    module === "profile" || module === "achievements"
      ? await withDatabase(database, (db) =>
          db.mediaAsset.findMany({
            where: {
              provider: "local-postgres",
              status: { not: "ARCHIVED" },
              ...(module === "profile"
                ? { category: "portrait", consentConfirmed: true }
                : { category: "certificate" }),
            },
            select: { id: true, caption: true, altText: true },
            orderBy: { createdAt: "desc" },
          }),
        )
      : [];
  const choices = library.map((asset) => ({
    id: asset.id,
    label: asset.caption || asset.altText || asset.id,
  }));
  const entries = await withDatabase(database, (db) =>
    db.contentEntry.findMany({
      where: { key: "main", domain: { in: section.domains } },
      include: {
        draft: true,
        published: true,
        revisions: {
          orderBy: { createdAt: "desc" },
          take: 25,
          select: { id: true, createdAt: true },
        },
      },
    }),
  );
  return (
    <>
      <h1>{section.title}</h1>
      {section.domains.map((domain) => {
        const entry = entries.find((row) => row.domain === domain);
        const revision = entry?.draft ?? entry?.published;
        const schema = z.toJSONSchema(sectionSchemas[domain], {
          io: "input",
        }) as Field;
        if (domain === "PROFILE" && schema.properties) {
          schema.properties.professionalPortrait.choices = choices;
          schema.properties.casualPortrait.choices = choices;
        }
        if (domain === "ACHIEVEMENTS" && schema.items?.properties)
          schema.items.properties.certificateDocument.choices = choices;
        const title = domain
          .toLowerCase()
          .replaceAll("_", " ")
          .replace(/^./, (char) => char.toUpperCase());
        if (preview === domain && revision)
          return (
            <section key={domain} aria-label="Saved content preview">
              <Link href={"/admin/" + module} prefetch={false}>
                Back to editor
              </Link>
              <h2>Preview · {title}</h2>
              <PreviewValue value={revision.payload as FormValue} />
              {editorialMedia(domain, revision.payload)
                .map(({ id }) => library.find((asset) => asset.id === id))
                .filter(
                  (asset, index, assets) =>
                    asset && assets.indexOf(asset) === index,
                )
                .map(
                  (asset) =>
                    asset && (
                      <p key={asset.id}>
                        <a href={"/admin/files/" + asset.id}>
                          Review{" "}
                          {asset.caption || asset.altText || "attached file"}
                        </a>
                      </p>
                    ),
                )}
            </section>
          );
        return (
          <details
            key={domain}
            className="cms-editor-section"
            open={section.domains.length === 1}
          >
            <summary>
              {title} ·{" "}
              {entry?.draft
                ? "Draft edits"
                : entry
                  ? statusLabels[entry.status]
                  : "Empty"}
            </summary>
            <ContentEditor
              key={revision?.id ?? domain}
              schema={schema}
              initial={revision?.payload as FormValue | undefined}
              action={saveEditorialDraft.bind(
                null,
                module,
                domain,
                revision?.id ?? null,
              )}
              title={title}
            />
            {entry && revision && (
              <PublicationPanel
                target={{ type: "section", module, domain }}
                status={entry.status}
                revisionId={revision.id}
                revisions={entry.revisions}
                preview={"/admin/" + module + "?preview=" + domain}
              />
            )}
          </details>
        );
      })}
    </>
  );
}
