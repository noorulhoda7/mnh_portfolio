import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Monogram } from "@/components/brand/mark";
import { editorialSections } from "@/features/cms/admin-sections";
import {
  currentAdmin,
  requireAdmin,
  requireAdminConfig,
} from "@/features/cms/local-auth";
import { login, logout, revokeAllSessions } from "../actions";
import { MediaPanel } from "../media-panel";
import {
  Activity,
  Overview,
  ProjectAdmin,
  SectionEditor,
  WorkspaceNav,
} from "../workspace";
import "./admin.css";

export const metadata = { robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ section?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LocalAdminPage({ params, searchParams }: Props) {
  const config = requireAdminConfig();
  const { section = [] } = await params;
  if (section.length === 1 && section[0] === "login") {
    if (await currentAdmin(config)) redirect("/admin");
    const failed = (await searchParams).error === "1";
    return (
      <section className="cms-panel cms-login" aria-labelledby="cms-heading">
        <Monogram />
        <h1 id="cms-heading">Owner sign in</h1>
        {failed && (
          <p role="alert">
            Sign-in failed. Check your details or try again later.
          </p>
        )}
        {config.mode === "google" ? (
          <form method="post" action="/api/auth/continue/google">
            <button type="submit">Sign in with Google</button>
          </form>
        ) : (
          <form action={login}>
            <label>
              Email{" "}
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
                maxLength={254}
              />
            </label>
            <label>
              Password{" "}
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={128}
              />
            </label>
            <button type="submit">Sign in</button>
          </form>
        )}
      </section>
    );
  }

  const session = await requireAdmin(config);
  const [module = "", slug] = section;
  const query = await searchParams;
  if (section.length > (module === "projects" ? 2 : 1)) notFound();
  let content;
  if (!module) content = <Overview database={config.database} />;
  else if (module === "security")
    content = (
      <>
        <h1>Session security</h1>
        <form action={revokeAllSessions}>
          <p>Sign out this browser and revoke every other active session.</p>
          <button type="submit">Revoke all sessions</button>
        </form>
      </>
    );
  else if (module === "media" || module === "resume")
    content = (
      <MediaPanel
        database={config.database}
        resume={module === "resume"}
        filter={typeof query.q === "string" ? query.q : undefined}
      />
    );
  else if (module === "activity")
    content = <Activity database={config.database} />;
  else if (module === "projects")
    content = (
      <ProjectAdmin
        database={config.database}
        slug={slug}
        query={typeof query.q === "string" ? query.q : undefined}
        status={typeof query.status === "string" ? query.status : undefined}
        preview={typeof query.preview === "string" ? query.preview : undefined}
      />
    );
  else if (Object.hasOwn(editorialSections, module))
    content = (
      <SectionEditor
        database={config.database}
        module={module as keyof typeof editorialSections}
        preview={typeof query.preview === "string" ? query.preview : undefined}
      />
    );
  else notFound();
  return (
    <div className="cms-workspace">
      <aside className="cms-sidebar">
        <Monogram />
        <WorkspaceNav path={module} />
        <p>{session.admin.email}</p>
        <form action={logout}>
          <button type="submit">Sign out</button>
        </form>
      </aside>
      <section className="cms-panel">
        {module && (
          <nav aria-label="Breadcrumb">
            <Link href="/admin" prefetch={false}>
              Admin
            </Link>
            {slug && (
              <>
                {" "}
                /{" "}
                <Link href="/admin/projects" prefetch={false}>
                  Projects
                </Link>
              </>
            )}
          </nav>
        )}
        {query.saved === "1" && <p role="status">Draft saved.</p>}
        {query.publication === "1" && (
          <p role="status">Publication status updated.</p>
        )}
        {query.media === "1" && <p role="status">Media library updated.</p>}
        {query.uploadError === "1" && (
          <p role="alert">
            Upload rejected. Check the file type, size and required details.
          </p>
        )}
        {query.duplicate === "1" && (
          <p role="alert">This project address is already in use.</p>
        )}
        {query.error === "1" && (
          <p role="alert">
            Changes could not be saved. Check required fields and reload the
            latest version if it was changed elsewhere.
          </p>
        )}
        {content}
      </section>
    </div>
  );
}
