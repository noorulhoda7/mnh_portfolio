import { z } from "zod";
import { withDatabase } from "@/features/cms/database";
import { localAdminConfig } from "@/features/cms/local-auth-config";
import { currentAdmin } from "@/features/cms/local-auth";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "sandbox; default-src 'none'",
};

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const config = localAdminConfig();
  if (!config) return new Response(null, { status: 404, headers });
  if (!(await currentAdmin(config)))
    return new Response(null, { status: 401, headers });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404, headers });
  try {
    const asset = await withDatabase(config.database, (db) =>
      db.mediaAsset.findFirst({
        where: { id, provider: "local-postgres", status: { not: "ARCHIVED" } },
        select: { mimeType: true, data: true },
      }),
    );
    if (!asset?.data) return new Response(null, { status: 404, headers });
    const pdf = asset.mimeType === "application/pdf";
    return new Response(new Uint8Array(asset.data), {
      headers: {
        ...headers,
        "Content-Type": asset.mimeType,
        "Content-Disposition": pdf
          ? 'attachment; filename="document.pdf"'
          : 'inline; filename="image.png"',
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
