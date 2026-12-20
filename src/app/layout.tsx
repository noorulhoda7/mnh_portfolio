import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { siteEnv } from "@/config/env";
import { owner } from "@/content/owner";
import { Shell } from "@/components/layout/shell";
import { optionalPublishedSection } from "@/features/cms/public-content";

const baseMetadata: Metadata = {
  metadataBase: siteEnv.origin ? new URL(siteEnv.origin) : undefined,
  title: { default: "MNH — Beyond Conventional", template: "%s | MNH" },
  description: owner.statement,
  openGraph: {
    type: "website",
    siteName: "MNH — Beyond Conventional",
    title: owner.name,
    description: owner.statement,
  },
  twitter: { card: "summary", title: owner.name, description: owner.statement },
  robots: { index: siteEnv.indexable, follow: siteEnv.indexable },
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await optionalPublishedSection("SETTINGS").catch(
    () => undefined,
  );
  if (!settings) return baseMetadata;
  return {
    ...baseMetadata,
    title: { default: settings.title, template: "%s | " + settings.title },
    description: settings.description,
    openGraph: {
      ...baseMetadata.openGraph,
      siteName: settings.title,
      description: settings.description,
    },
    twitter: { ...baseMetadata.twitter, description: settings.description },
  };
}

const themeScript = `try {
  var preference = localStorage.getItem("mnh-theme");
  if (preference === "dark" || preference === "light") document.documentElement.dataset.theme = preference;
} catch (_) {}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
