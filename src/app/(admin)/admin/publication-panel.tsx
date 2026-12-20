import Link from "next/link";
import type { FormValue } from "@/features/cms/editor";
import { updatePublication } from "./publication-actions";

type Target = Parameters<typeof updatePublication>[0];
type Operation = Parameters<typeof updatePublication>[1];

function Change({
  target,
  operation,
  revisionId,
  label,
}: {
  target: Target;
  operation: Operation;
  revisionId: string | null;
  label: string;
}) {
  return (
    <form
      action={updatePublication.bind(null, target, operation, revisionId)}
      className="cms-buttons"
    >
      <label className="cms-checkbox">
        <input type="checkbox" name="confirm" value="yes" required /> Confirm{" "}
        {label.toLowerCase()}
      </label>
      <button type="submit">{label}</button>
    </form>
  );
}

export function PublicationPanel({
  target,
  status,
  revisionId,
  preview,
  revisions,
}: {
  target: Target;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  revisionId: string;
  preview: string;
  revisions: { id: string; createdAt: Date }[];
}) {
  return (
    <section className="cms-publication" aria-label="Publication">
      <h2>Publication</h2>
      <p>Review the saved revision before changing its publication status.</p>
      <Link href={preview} prefetch={false}>
        Preview saved content
      </Link>
      {status === "ARCHIVED" ? (
        <Change
          target={target}
          operation="restore"
          revisionId={null}
          label="Restore to drafts"
        />
      ) : (
        <>
          <Change
            target={target}
            operation="publish"
            revisionId={revisionId}
            label="Publish saved revision"
          />
          {status === "PUBLISHED" && (
            <Change
              target={target}
              operation="unpublish"
              revisionId={null}
              label="Unpublish"
            />
          )}
          <Change
            target={target}
            operation="archive"
            revisionId={null}
            label="Archive"
          />
        </>
      )}
      <details>
        <summary>Revision history</summary>
        {revisions.map((revision) => (
          <div key={revision.id}>
            <time dateTime={revision.createdAt.toISOString()}>
              {revision.createdAt.toISOString().replace("T", " ").slice(0, 23)}{" "}
              UTC
            </time>
            {revision.id === revisionId ? (
              <span> · Current editor revision</span>
            ) : (
              <Change
                target={target}
                operation="restore_revision"
                revisionId={revision.id}
                label="Restore revision to draft"
              />
            )}
          </div>
        ))}
      </details>
    </section>
  );
}

export function PreviewValue({ value }: { value: FormValue }) {
  if (Array.isArray(value))
    return (
      <ol>
        {value.map((entry, index) => (
          <li key={index}>
            <PreviewValue value={entry} />
          </li>
        ))}
      </ol>
    );
  if (typeof value === "object" && value !== null)
    return (
      <dl>
        {Object.entries(value).map(([key, entry]) => (
          <div key={key}>
            <dt>{key.replace(/([a-z])([A-Z])/g, "$1 $2")}</dt>
            <dd>
              <PreviewValue value={entry} />
            </dd>
          </div>
        ))}
      </dl>
    );
  return (
    <span>{typeof value === "boolean" ? (value ? "Yes" : "No") : value}</span>
  );
}
