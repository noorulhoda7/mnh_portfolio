import { Container } from "@/components/ui/primitives";
import {
  chapters as fixtureChapters,
  education as fixtureEducation,
  internship as fixtureInternship,
} from "@/content/personal";
import { publishedSection } from "@/features/cms/public-content";
import { ChapterNav } from "@/features/identity/chapter-nav";
import {
  EditorialHeader,
  EditorialLink,
  IdentityData,
  identityMetadata,
  ReadingLinks,
} from "@/features/identity/editorial";

const title = "Roots to Horizons";
const description =
  "Six chapters from Saharsa through engineering, the PetBasket internship and building Vekrion Technology, with a look at what comes next.";
export const metadata = identityMetadata(title, description, "/journey");

export default async function Journey() {
  const [chapters, education, internship] = await Promise.all([
    publishedSection("JOURNEY", fixtureChapters),
    publishedSection("EDUCATION", fixtureEducation),
    publishedSection("EXPERIENCE", fixtureInternship),
  ]);
  return (
    <>
      <IdentityData title={title} description={description} path="/journey" />
      <div className="identity-ink journey-hero">
        <Container className="identity-hero">
          <EditorialHeader label="Personal journey" title={title}>
            <p>
              From Saharsa to engineering, entrepreneurship and the work I hope
              to do next.
            </p>
          </EditorialHeader>
          <p className="journey-intro-note">
            Six chapters explore the places, decisions and ideas that shaped my
            direction.
          </p>
        </Container>
      </div>
      <Container className="journey-index">
        <ChapterNav
          chapters={chapters.map(({ id, title }) => ({ id, title }))}
        />
        <ol className="journey-chapters">
          {chapters.map((chapter, index) => (
            <li key={chapter.id} className="journey-chapter">
              <section
                id={chapter.id}
                tabIndex={-1}
                aria-labelledby={chapter.id + "-title"}
              >
                <p className="eyebrow">
                  Chapter {String(index + 1).padStart(2, "0")} <span>·</span>{" "}
                  {chapter.context}
                </p>
                <h2 id={chapter.id + "-title"}>{chapter.title}</h2>
                <p>{chapter.body}</p>
                {chapter.id === "engineering" && (
                  <p className="journey-record">
                    {education.degree}
                    <br />
                    {education.institution}
                    <br />
                    {education.years}
                  </p>
                )}
                {chapter.id === "learning-to-building" && (
                  <EditorialLink href={internship.href}>
                    PetBasket project details
                  </EditorialLink>
                )}
                {"link" in chapter && chapter.link && (
                  <EditorialLink href={chapter.link.href}>
                    {chapter.link.label}
                  </EditorialLink>
                )}
              </section>
            </li>
          ))}
        </ol>
      </Container>
      <ReadingLinks
        links={[
          { href: "/about", label: "About me" },
          { href: "/philosophy", label: "My philosophy" },
          { href: "/contact", label: "Get in touch" },
        ]}
      />
    </>
  );
}
