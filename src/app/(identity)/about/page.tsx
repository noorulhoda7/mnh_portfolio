import { Container } from "@/components/ui/primitives";
import { publishedSection } from "@/features/cms/public-content";
import { owner } from "@/content/owner";
import {
  ambitions as fixtureAmbitions,
  approvedPortraits,
  biography as fixtureBiography,
  education as fixtureEducation,
  traits as fixtureTraits,
  values as fixtureValues,
} from "@/content/personal";
import {
  EditorialHeader,
  EditorialLink,
  IdentityData,
  identityMetadata,
  PortraitPlate,
  ReadingLinks,
} from "@/features/identity/editorial";

const title = "About Mohammad Noorul Hoda";
const description =
  "Meet Mohammad Noorul Hoda, an engineer and entrepreneur from Saharsa, Bihar, and learn about his education, values and ambitions.";
export const metadata = identityMetadata(title, description, "/about");

export default async function About() {
  const [profile, education, philosophy] = await Promise.all([
    publishedSection("PROFILE", {
      name: owner.name,
      hometown: owner.hometown,
      headline: owner.identity,
      biography: fixtureBiography,
      traits: fixtureTraits,
      ambitions: fixtureAmbitions,
    }),
    publishedSection("EDUCATION", fixtureEducation),
    publishedSection("PHILOSOPHY", { values: fixtureValues }),
  ]);
  const { biography, traits, ambitions } = profile;
  const { values } = philosophy;
  return (
    <>
      <IdentityData
        title={title}
        description={description}
        path="/about"
        profile
      />
      <Container className="identity-hero profile-hero">
        <EditorialHeader label="About me" title={profile.name}>
          <p>{biography.introduction}</p>
          <EditorialLink href="/journey">Follow my journey</EditorialLink>
        </EditorialHeader>
        <PortraitPlate
          kind={approvedPortraits.about}
          caption={profile.hometown}
        />
      </Container>
      <section className="identity-band" aria-labelledby="background-title">
        <Container className="identity-split">
          <h2 id="background-title">Roots and direction.</h2>
          <div className="identity-copy">
            <p>{biography.background}</p>
            <p>{biography.motivation}</p>
            <p>{biography.practice}</p>
            <EditorialLink href="/projects">Explore my work</EditorialLink>
          </div>
        </Container>
      </section>
      <Container className="identity-split identity-chapter">
        <section aria-labelledby="mindset-title">
          <h2 id="mindset-title">The way I think.</h2>
          <p className="identity-lede">
            {profile.headline}. I’m drawn to practical problems and to questions
            that benefit from more than one point of view.
          </p>
          <ul className="identity-tags">
            {traits.map((trait) => (
              <li key={trait}>{trait}</li>
            ))}
          </ul>
        </section>
        <div>
          <section
            className="identity-education"
            aria-labelledby="education-title"
          >
            <p className="eyebrow">Formal education</p>
            <h2 id="education-title">{education.institution}</h2>
            <p>{education.degree}</p>
            <p>{education.years}</p>
          </section>
          <section
            className="identity-education"
            aria-labelledby="interests-title"
          >
            <h2 id="interests-title">Beyond engineering.</h2>
            <p>
              Technology and AI, entrepreneurship, research, business and
              economics are part of how I explore new ideas.
            </p>
            <EditorialLink href="/interests">
              Explore my interests
            </EditorialLink>
          </section>
        </div>
      </Container>
      <section className="identity-band" aria-labelledby="ambitions-title">
        <Container className="identity-split">
          <div>
            <p className="eyebrow">Future ambitions</p>
            <h2 id="ambitions-title">What I’m working toward.</h2>
          </div>
          <ul className="identity-ruled">
            {ambitions.map((ambition) => (
              <li key={ambition}>{ambition}</li>
            ))}
          </ul>
        </Container>
      </section>
      <Container className="identity-chapter">
        <section aria-labelledby="values-title">
          <h2 id="values-title">What guides me.</h2>
          <ul className="identity-tags">
            {values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </section>
      </Container>
      <ReadingLinks
        links={[
          { href: "/philosophy", label: "My philosophy" },
          { href: "/impact", label: "Humanity and impact" },
          { href: "/contact", label: "Get in touch" },
        ]}
      />
    </>
  );
}
