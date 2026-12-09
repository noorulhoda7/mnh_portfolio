import {
  Container,
  SectionHeading,
  TextLink,
} from "@/components/ui/primitives";
import { pageMetadata } from "@/config/metadata";
import { contactLinks, owner } from "@/content/owner";
import {
  approvedResume,
  careerSummary,
  professionalCapabilities,
  recruiterProjects,
} from "@/content/professional";
import { IdentityData } from "@/features/identity/editorial";
import {
  EducationRecord,
  EmploymentRecord,
  ProfessionalLink,
} from "@/features/professional/editorial";
import { projects } from "@/features/projects/catalog";

const description =
  "Professional summary, engineering education, PetBasket internship, selected projects and direct contact for Mohammad Noorul Hoda.";
export const metadata = pageMetadata(
  "Recruiter Mode",
  description,
  "/recruiter",
);

export default function Recruiter() {
  return (
    <Container className="page recruiter-page">
      <IdentityData
        title="Recruiter Mode"
        description={description}
        path="/recruiter"
        profile
      />
      <div className="recruiter-heading">
        <SectionHeading eyebrow="Recruiter Mode" title={owner.name}>
          <p>{careerSummary}</p>
        </SectionHeading>
        <p className="recruiter-print-hint">
          Use your browser’s print command to print or save this profile.
        </p>
      </div>
      <div className="recruiter-grid">
        <div className="recruiter-main">
          <section
            className="recruiter-section"
            aria-labelledby="employment-heading"
          >
            <h2 id="employment-heading">Professional experience</h2>
            <EmploymentRecord />
          </section>
          <section
            className="recruiter-section"
            aria-labelledby="selected-heading"
          >
            <h2 id="selected-heading">Selected projects</h2>
            <ul className="recruiter-projects">
              {recruiterProjects.map((slug) => {
                const project = projects.find((entry) => entry.slug === slug)!;
                return (
                  <li key={slug}>
                    <ProfessionalLink href={"/projects/" + slug}>
                      {project.title}
                    </ProfessionalLink>
                    <p>{project.role}</p>
                  </li>
                );
              })}
            </ul>
          </section>
          <section
            className="recruiter-section"
            aria-labelledby="venture-heading"
          >
            <h2 id="venture-heading">Entrepreneurial experience</h2>
            <p>
              Founder & Developer at Vekrion Technology, a venture focused on
              helping individuals and local businesses grow digitally.
            </p>
            <ProfessionalLink href="/ventures">
              Entrepreneurial ventures
            </ProfessionalLink>
          </section>
        </div>
        <div className="recruiter-sidebar">
          <section
            className="recruiter-section"
            aria-labelledby="recruiter-education-heading"
          >
            <h2 id="recruiter-education-heading">Education</h2>
            <EducationRecord />
          </section>
          <section
            className="recruiter-section"
            aria-labelledby="technical-heading"
          >
            <h2 id="technical-heading">Technical capabilities</h2>
            <ul className="professional-tags">
              {professionalCapabilities
                .slice(0, 4)
                .flatMap(({ items }) => items)
                .map((item) => (
                  <li key={item}>{item}</li>
                ))}
            </ul>
            <ProfessionalLink href="/skills">
              Capabilities in context
            </ProfessionalLink>
          </section>
          <section
            className="recruiter-section recruiter-contact"
            aria-labelledby="recruiter-contact-heading"
          >
            <h2 id="recruiter-contact-heading">Professional contact</h2>
            <ul>
              {contactLinks.map(({ label, href, detail }) => (
                <li key={label}>
                  <TextLink href={href}>
                    {label === "Email"
                      ? "Email " + owner.name
                      : detail
                        ? label + " · " + detail
                        : label}
                  </TextLink>
                  {label === "Email" && <span> · {owner.email}</span>}
                </li>
              ))}
            </ul>
            {approvedResume ? (
              <p>
                <a href={approvedResume.href} download>
                  Download approved résumé (PDF)
                </a>
                {approvedResume.updated && (
                  <>
                    {" "}
                    · Updated{" "}
                    <time dateTime={approvedResume.updated}>
                      {approvedResume.updated}
                    </time>
                  </>
                )}
              </p>
            ) : (
              <p>For résumé enquiries, please reach out by email.</p>
            )}
          </section>
        </div>
      </div>
    </Container>
  );
}
