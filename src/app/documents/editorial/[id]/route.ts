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
  )
    return new Response(null, { status: 404, headers });
  const url = process.env.DATABASE_URL;
  if (!url) return new Response(null, { status: 503, headers });
  try {
    const asset = await withDatabase(url, (db) =>
      db.mediaAsset.findFirst({
        where: {
          id,
          provider: "local-postgres",
          status: { not: "ARCHIVED" },
          OR: [
            {
              category: "portrait",
              mimeType: "image/png",
              consentConfirmed: true,
              editorialUses: {
                some: {
                  revision: {
                    publishedFor: { domain: "PROFILE", status: "PUBLISHED" },
                  },
                },
              },
            },
            {
              category: "certificate",
              mimeType: "application/pdf",
              editorialUses: {
                some: {
                  revision: {
                    publishedFor: {
                      domain: "ACHIEVEMENTS",
                      status: "PUBLISHED",
                    },
                  },
                },
              },
            },
          ],
        },
        select: { data: true, mimeType: true },
      }),
    );
    if (!asset?.data) return new Response(null, { status: 404, headers });
    return new Response(new Uint8Array(asset.data), {
      headers: {
        ...headers,
        "Content-Type": asset.mimeType,
        "Content-Disposition":
          asset.mimeType === "application/pdf"
            ? 'attachment; filename="certificate.pdf"'
            : 'inline; filename="portrait.png"',
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
