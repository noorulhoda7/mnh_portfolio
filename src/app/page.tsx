import { owner } from "@/content/owner";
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

export const metadata = {
  ...pageMetadata(
    title,
    "Meet Mohammad Noorul Hoda, an engineer and entrepreneur from Saharsa, Bihar. Explore his work, Vekrion Technology and the ideas that shape his journey.",
    "/",
    false,
  ),
  title: { absolute: title },
};

export default function Home() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: owner.name,
    ...(siteEnv.origin ? { url: siteEnv.origin } : {}),
    homeLocation: { "@type": "Place", name: owner.hometown },
    sameAs: [owner.links.LinkedIn, owner.links.GitHub],
  };

  return (
    <div className="homepage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <Dimensions />
      <SelectedWork />
      <JourneyAndVenture />
      <CapabilitiesAndInterests />
      <PurposeAndPathways />
      <Contact />
    </div>
  );
}
