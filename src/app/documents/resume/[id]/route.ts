import { z } from "zod";
import { withDatabase } from "@/features/cms/database";

const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "sandbox; default-src 'none'",
};

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (
    process.env.MNH_PUBLISHED_CONTENT !== "1" ||
    !z.uuid().safeParse(id).success
  ) {
    return new Response(null, { status: 404, headers });
  }
  const url = process.env.DATABASE_URL;
  if (!url) return new Response(null, { status: 503, headers });
  try {
    const version = await withDatabase(url, (db) =>
      db.resumeVersion.findFirst({
        where: {
          id,
          active: true,
          approvedAt: { not: null },
          media: {
            status: "PUBLISHED",
            mimeType: "application/pdf",
            provider: "local-postgres",
          },
        },
        select: { media: { select: { data: true } } },
      }),
    );
    if (!version?.media.data)
      return new Response(null, { status: 404, headers });
    return new Response(new Uint8Array(version.media.data), {
      headers: {
        ...headers,
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="mnh-resume.pdf"',
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
