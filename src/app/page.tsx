import { contactLinks, owner } from "@/content/owner";
import {
  optionalPublishedSection,
  publishedSection,
  readProjects,
} from "@/features/cms/public-content";
import { siteEnv } from "@/config/env";
import { pageMetadata } from "@/config/metadata";
import {
  CapabilitiesAndInterests,
  Contact,
  Dimensions,
  Hero,
  JourneyAndVenture,
  PurposeAndPathways,
  SelectedWork,
} from "@/features/home/sections";
import "@/styles/home.css";

const title = owner.name + " | MNH — Beyond Conventional";

const defaultMetadata = {
  ...pageMetadata(
    title,
    "Meet Mohammad Noorul Hoda, an engineer and entrepreneur from Saharsa, Bihar. Explore his work, Vekrion Technology and the ideas that shape his journey.",
    "/",
  ),
  title: { absolute: title },
};

export async function generateMetadata() {
  const settings = await optionalPublishedSection("SETTINGS");
  if (!settings) return defaultMetadata;
  const profile = await optionalPublishedSection("PROFILE");
  const heading = (profile?.name ?? owner.name) + " | " + settings.title;
  return {
    ...pageMetadata(heading, settings.description, "/"),
    title: { absolute: heading },
  };
}

export default async function Home() {
  // Start the project read alongside the CMS sections used by the hero.
  const projects = readProjects();
  return (
    <div className="homepage">
      <PersonStructuredData />
      <Hero />
      <Dimensions />
      <SelectedWork projects={projects} />
      <JourneyAndVenture />
      <CapabilitiesAndInterests />
      <PurposeAndPathways />
      <Contact />
    </div>
  );
}

async function PersonStructuredData() {
  const [profile, links] = await Promise.all([
    publishedSection("PROFILE", { name: owner.name, hometown: owner.hometown }),
    publishedSection("SOCIAL_LINKS", contactLinks),
  ]);
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    ...(siteEnv.origin ? { url: siteEnv.origin } : {}),
    homeLocation: { "@type": "Place", name: profile.hometown },
    sameAs: links
      .filter(({ label }) => label === "LinkedIn" || label === "GitHub")
      .map(({ href }) => href),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(person).replace(/</g, "\\u003c"),
      }}
    />
  );
}
