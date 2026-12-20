import { TextLink } from "@/components/ui/primitives";
import { optionalPublishedSection } from "@/features/cms/public-content";

const kinds = {
  CERTIFICATION: "Professional certification",
  TRAINING: "Course or training completion",
  PARTICIPATION: "Competition participation",
  QUALIFICATION: "Competition qualification",
  ACADEMIC_AWARD: "Academic award",
};

export async function PublishedAchievements() {
  const items = await optionalPublishedSection("ACHIEVEMENTS");
  if (!items?.length) return null;
  return (
    <section className="recruiter-section">
      <h2>Achievements</h2>
      {items.map((item, index) => (
        <article key={index}>
          <h3>{item.title}</h3>
          <p>
            {item.issuer} · {kinds[item.kind]}
            {item.date && (
              <>
                {" "}
                · <time dateTime={item.date}>{item.date}</time>
              </>
            )}
          </p>
          <p>{item.description}</p>
          {item.verificationUrl && (
            <TextLink href={item.verificationUrl}>Verify {item.title}</TextLink>
          )}
          {item.certificateDocument && (
            <p>
              <a href={"/documents/editorial/" + item.certificateDocument}>
                Download certificate (PDF)
              </a>
            </p>
          )}
        </article>
      ))}
    </section>
  );
}
