import { withDatabase } from "@/features/cms/database";
import { archiveMedia, setResumeActive, uploadMedia } from "./media-actions";

const categories = [
  ["portrait", "Portrait"],
  ["personal", "Personal photograph"],
  ["travel", "Travel photograph"],
  ["certificate", "Certificate document"],
  ["gallery", "Future gallery"],
];

export async function MediaPanel({
  database,
  resume,
  filter,
}: {
  database: string;
  resume: boolean;
  filter?: string;
}) {
  const versions = resume
    ? await withDatabase(database, (db) =>
        db.resumeVersion.findMany({
          take: 50,
          orderBy: { uploadedAt: "desc" },
          select: {
            id: true,
            name: true,
            mediaId: true,
            active: true,
            approvedAt: true,
          },
        }),
      )
    : [];
  const assets = resume
    ? []
    : await withDatabase(database, (db) =>
        db.mediaAsset.findMany({
          where: {
            status: { not: "ARCHIVED" },
            ...(filter
              ? {
                  OR: [
                    {
                      category: {
                        contains: filter.slice(0, 100),
                        mode: "insensitive",
                      },
                    },
                    {
                      caption: {
                        contains: filter.slice(0, 100),
                        mode: "insensitive",
                      },
                    },
                    {
                      altText: {
                        contains: filter.slice(0, 100),
                        mode: "insensitive",
                      },
                    },
                  ],
                }
              : {}),
          },
          orderBy: { createdAt: "desc" },
          take: 100,
          select: {
            id: true,
            mimeType: true,
            category: true,
            caption: true,
            altText: true,
            status: true,
            _count: {
              select: { projectUses: true, resumes: true, editorialUses: true },
            },
          },
        }),
      );
  return (
    <>
      <h1>{resume ? "Résumé versions" : "Media library"}</h1>
      <form action={uploadMedia.bind(null, resume)}>
        <label>
          {resume ? "Version name" : "Caption"}{" "}
          <input name="label" maxLength={180} required={resume} />
        </label>
        {!resume && (
          <>
            <label>
              Category{" "}
              <select name="category">
                {categories.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Alternative text for images{" "}
              <input name="altText" maxLength={500} />
            </label>
            <label className="cms-checkbox">
              <input type="checkbox" name="consent" value="yes" /> I have
              permission from identifiable people shown.
            </label>
          </>
        )}
        <label>
          {resume ? "PDF file" : "PNG or PDF file"}{" "}
          <input
            name="file"
            type="file"
            accept={resume ? "application/pdf" : "image/png,application/pdf"}
            required
          />
        </label>
        <p>Maximum upload size 800 KB. New uploads are private.</p>
        <button type="submit">Upload private file</button>
      </form>
      {resume ? (
        <section className="cms-publication">
          <h2>Uploaded versions</h2>
          {!versions.length && <p>No résumé has been uploaded.</p>}
          {versions.map((version) => (
            <article key={version.id}>
              <h3>{version.name}</h3>
              <p>
                {version.active
                  ? "Approved and selected"
                  : version.approvedAt
                    ? "Previously approved"
                    : "Private draft"}
              </p>
              <a href={"/admin/files/" + version.mediaId}>
                Download to review PDF
              </a>
              <form
                action={setResumeActive.bind(null, version.id, !version.active)}
              >
                <label className="cms-checkbox">
                  <input type="checkbox" name="confirm" value="yes" required />
                  {version.active
                    ? "Confirm removal from public selection"
                    : "I reviewed this PDF and approve it for public access"}
                </label>
                <button type="submit">
                  {version.active
                    ? "Unpublish résumé"
                    : "Approve and select résumé"}
                </button>
              </form>
            </article>
          ))}
        </section>
      ) : (
        <section className="cms-publication">
          <h2>Stored assets</h2>
          <form action="/admin/media" method="get" className="cms-search">
            <label>
              Search assets{" "}
              <input
                type="search"
                name="q"
                defaultValue={filter}
                maxLength={100}
              />
            </label>
            <button type="submit">Search</button>
          </form>
          {!assets.length && <p>No matching assets.</p>}
          {assets.map((asset) => (
            <article key={asset.id}>
              <h3>{asset.caption || asset.category}</h3>
              <p>
                {asset.category} ·{" "}
                {asset.status === "DRAFT"
                  ? "Private"
                  : "Selected for publication"}{" "}
                ·{" "}
                {asset._count.projectUses +
                  asset._count.resumes +
                  asset._count.editorialUses}{" "}
                references
              </p>
              {asset.altText && <p>{asset.altText}</p>}
              <a href={"/admin/files/" + asset.id}>
                {asset.mimeType === "image/png"
                  ? "Open private image"
                  : "Download to review document"}
              </a>
              {asset.status === "DRAFT" &&
                !asset._count.projectUses &&
                !asset._count.resumes &&
                !asset._count.editorialUses && (
                  <form action={archiveMedia.bind(null, asset.id)}>
                    <label className="cms-checkbox">
                      <input
                        type="checkbox"
                        name="confirm"
                        value="yes"
                        required
                      />{" "}
                      Confirm file deletion
                    </label>
                    <button type="submit">Delete unused file</button>
                  </form>
                )}
            </article>
          ))}
        </section>
      )}
    </>
  );
}
