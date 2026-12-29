import Link from "next/link";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { Container, TextLink } from "@/components/ui/primitives";
import { Monogram } from "@/components/brand/mark";
import { contactLinks as fixtureContactLinks, owner } from "@/content/owner";
import type { Project } from "@/features/projects/catalog";
import {
  publishedPortrait,
  publishedSection,
} from "@/features/cms/public-content";
import { Portrait } from "./portrait";
import {
  capabilities as fixtureCapabilities,
  dimensions as fixtureDimensions,
  interests as fixtureInterests,
  pathways as fixturePathways,
  selectedWork as fixtureSelectedWork,
  values as fixtureValues,
} from "./content";

function InlineArrow() {
  return <ArrowUpRight size={17} aria-hidden="true" />;
}

function Heading({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="editorial-heading">
      <p className="eyebrow">{label}</p>
      <h2 id={id}>{children}</h2>
    </div>
  );
}

export async function Hero() {
  const [profile, homepage, contacts, portrait] = await Promise.all([
    publishedSection("PROFILE", {
      name: owner.name,
      hometown: owner.hometown,
      statement: owner.statement,
    }),
    publishedSection("HOMEPAGE", { introduction: undefined }),
    publishedSection("SOCIAL_LINKS", fixtureContactLinks),
    publishedPortrait("professional"),
  ]);
  const linkedIn = contacts.find(({ label }) => label === "LinkedIn");
  const github = contacts.find(({ label }) => label === "GitHub");
  return (
    <section className="signature-hero" aria-labelledby="home-title">
      <Container className="hero-editorial">
        <div className="hero-editorial-copy">
          <p className="eyebrow">
            <span className="signature-dot" /> Beyond Conventional
          </p>
          <h1 id="home-title">{profile.name}</h1>
          <p className="hero-manifesto">
            {profile.statement === owner.statement ? (
              <>
                <span>Small-town roots.</span> <span>Global ambitions.</span>{" "}
                <em>Humanity at heart.</em>
              </>
            ) : (
              <span>{profile.statement}</span>
            )}
          </p>
          <p className="hero-intro">
            {homepage.introduction ??
              "Engineer, entrepreneur, independent thinker, problem solver and lifelong learner. I’m exploring what technology and business can do for people."}
          </p>
          <div className="actions">
            <a href="#my-world" className="button">
              Explore My World <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a href="#connect" className="button button-secondary">
              Let’s Connect <InlineArrow />
            </a>
          </div>
          <div className="hero-links">
            <Link prefetch={false} href="/recruiter">
              Recruiter information
            </Link>
            {linkedIn && (
              <TextLink href={linkedIn.href}>
                LinkedIn <InlineArrow />
              </TextLink>
            )}
            {github && (
              <TextLink href={github.href}>
                GitHub <InlineArrow />
              </TextLink>
            )}
          </div>
        </div>
        <figure className="hero-portrait">
          <div className="portrait-mat">
            <Portrait
              kind="professional"
              published={portrait}
              available={process.env.MNH_PROFESSIONAL_PORTRAIT === "true"}
            />
            <span className="portrait-registration" aria-hidden="true">
              <Monogram />
            </span>
          </div>
          <figcaption>
            <span>
              <MapPin size={15} aria-hidden="true" />{" "}
              {portrait?.caption ?? profile.hometown}
            </span>
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}

export async function Dimensions() {
  const { dimensions } = await publishedSection("HOMEPAGE", {
    dimensions: fixtureDimensions,
  });
  return (
    <section
      className="editorial-section"
      id="my-world"
      aria-labelledby="dimensions-title"
      tabIndex={-1}
    >
      <Container className="editorial-split">
        <div>
          <Heading id="dimensions-title" label="Identity">
            The many dimensions of MNH.
          </Heading>
          <p className="editorial-aside">
            I build, ask questions and keep learning. Each part of my life
            changes how I approach the others.
          </p>
          <Link prefetch={false} className="editorial-link" href="/about">
            More about me <InlineArrow />
          </Link>
        </div>
        <ol className="dimension-list">
          {dimensions.map(({ title, body }) => (
            <li key={title}>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export async function SelectedWork({
  projects: projectRead,
}: {
  projects: Promise<readonly Project[]>;
}) {
  const [{ selectedWork: selection }, projects] = await Promise.all([
    publishedSection("HOMEPAGE", { selectedWork: fixtureSelectedWork }),
    projectRead,
  ]);
  const selectedWork = selection.flatMap((entry) => {
    const project = projects.find((candidate) => candidate.slug === entry.slug);
    return project && project.featured !== false
      ? [
          {
            ...project,
            category: entry.category,
            summary: entry.summary,
            technology: "technology" in entry ? entry.technology : undefined,
          },
        ]
      : [];
  });
  return (
    <section
      className="editorial-section work-section"
      aria-labelledby="work-title"
    >
      <Container>
        <div className="work-heading">
          <Heading id="work-title" label="Portfolio">
            Selected work.
          </Heading>
          <Link prefetch={false} className="editorial-link" href="/projects">
            View all projects <InlineArrow />
          </Link>
        </div>
        <ol className="work-ledger">
          {selectedWork.map((project) => (
            <li key={project.slug}>
              <div
                className="project-cover"
                data-project={project.slug}
                aria-hidden="true"
                style={
                  project.palette && {
                    background: project.palette.background,
                    color: project.palette.foreground,
                    borderInlineStartColor: project.palette.accent,
                  }
                }
              >
                <span>{project.category}</span>
                <strong>{project.coverText ?? project.title}</strong>
              </div>
              <div className="work-details">
                <p className="sr-only">{project.category}</p>
                <h3>
                  <Link prefetch={false} href={"/projects/" + project.slug}>
                    {project.title} <InlineArrow />
                  </Link>
                </h3>
                <p className="work-role">{project.role}</p>
                <p>{project.summary}</p>
                <p className="work-status">
                  <span className="signature-dot" /> {project.status}
                  {project.technology && " · " + project.technology}
                </p>
                {project.url && (
                  <TextLink href={project.url}>
                    Visit {project.title} <InlineArrow />
                  </TextLink>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function JourneyAndVenture() {
  return (
    <>
      <section
        className="editorial-section journey-section"
        aria-labelledby="journey-title"
      >
        <Container className="editorial-split">
          <div>
            <Heading id="journey-title" label="Personal journey">
              Roots to Horizons.
            </Heading>
            <p className="editorial-aside">
              Saharsa is home. The work ahead is an opportunity to collaborate
              across borders and make a meaningful contribution.
            </p>
            <Link prefetch={false} className="editorial-link" href="/journey">
              Follow the journey <InlineArrow />
            </Link>
          </div>
          <ol className="journey-track">
            <li>
              <h3>Saharsa, Bihar</h3>
              <p>
                Born and brought up in Saharsa, I chose engineering because I
                believed in what technological innovation could make possible.
              </p>
            </li>
            <li>
              <h3>ABES Engineering College</h3>
              <p>
                I studied Computer Science and Engineering with a focus on Data
                Science in Ghaziabad.
              </p>
            </li>
            <li>
              <h3>Vekrion Technology</h3>
              <p>
                Watching Shark Tank sparked my interest in entrepreneurship. I
                went on to establish Vekrion Technology.
              </p>
            </li>
          </ol>
        </Container>
      </section>
      <section className="venture-section" aria-labelledby="venture-title">
        <Container className="venture-inner">
          <div>
            <Heading id="venture-title" label="Entrepreneurial vision">
              Vekrion Technology.
            </Heading>
            <p className="venture-mission">
              Make digital transformation accessible to individuals and local
              businesses, helping them grow together through technology.
            </p>
          </div>
          <div className="venture-aside">
            <p>
              I’m building Vekrion around collaboration and an ambition for
              sustainable growth. It starts with understanding what local
              businesses need and building technology they can use.
            </p>
            <TextLink href={owner.links["Vekrion Technology"]}>
              Visit Vekrion Technology <InlineArrow />
            </TextLink>
          </div>
        </Container>
      </section>
    </>
  );
}

export async function CapabilitiesAndInterests() {
  const portrait = await publishedPortrait("casual");
  const { capabilities, interests } = await publishedSection("HOMEPAGE", {
    capabilities: fixtureCapabilities,
    interests: fixtureInterests,
  });
  return (
    <>
      <section
        className="editorial-section expertise-section"
        aria-labelledby="expertise-title"
      >
        <Container className="editorial-split">
          <Heading id="expertise-title" label="Technology & expertise">
            How I work.
          </Heading>
          <dl className="capability-list">
            {capabilities.map(({ title, body, tools }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>
                  <p>{body}</p>
                  <ul aria-label={title + " technologies"}>
                    {tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <section
        className="editorial-section interests-section"
        aria-labelledby="interests-title"
      >
        <Container className="interests-inner">
          <figure className="interests-image">
            <Portrait
              kind="casual"
              published={portrait}
              available={process.env.MNH_CASUAL_PORTRAIT === "true"}
            />
          </figure>
          <div>
            <Heading id="interests-title" label="Personal interests">
              Beyond the work.
            </Heading>
            <p className="editorial-aside">
              I’m curious about how people think, learn and build. These are the
              interests I want to make more room for.
            </p>
            <ul className="interests-list">
              {interests.map((pair) =>
                pair.map((interest) => <li key={interest}>{interest}</li>),
              )}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}

export async function PurposeAndPathways() {
  const { values, pathways } = await publishedSection("HOMEPAGE", {
    values: fixtureValues,
    pathways: fixturePathways,
  });
  return (
    <>
      <section className="purpose-section" aria-labelledby="purpose-title">
        <Container className="purpose-inner">
          <Heading id="purpose-title" label="Humanity & purpose">
            What I believe.
          </Heading>
          <p className="purpose-quote">
            I believe success is measured by what we achieve for ourselves and
            by the positive difference we make in the lives of others.
          </p>
          <p className="purpose-note">
            My family, Muhammad Ali and Dr. A.P.J. Abdul Kalam inspire me. I
            believe in peace, harmony, love and brotherhood.
          </p>
          <ul className="values-list" aria-label="Personal values">
            {values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
          <Link prefetch={false} className="editorial-link" href="/philosophy">
            Read my philosophy <InlineArrow />
          </Link>
        </Container>
      </section>
      <section
        className="editorial-section pathways-section"
        aria-labelledby="pathways-title"
      >
        <Container>
          <Heading id="pathways-title" label="Ways to connect">
            What brings you here?
          </Heading>
          <ul className="pathway-list">
            {pathways.map(({ title, body, href, action }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
                <Link prefetch={false} className="editorial-link" href={href}>
                  {action} <InlineArrow />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

export async function Contact() {
  const contactLinks = await publishedSection(
    "SOCIAL_LINKS",
    fixtureContactLinks,
  );
  return (
    <section
      className="contact-chapter"
      id="connect"
      aria-labelledby="connect-title"
      tabIndex={-1}
    >
      <Container className="contact-chapter-inner">
        <div>
          <Heading id="connect-title" label="Global connections">
            Great things begin with a conversation.
          </Heading>
          <p>
            I’d like to meet people working on thoughtful products, growing
            local businesses or solving problems in their communities.
          </p>
        </div>
        <ul className="contact-list">
          {contactLinks.map(({ label, href, detail }) => (
            <li key={label}>
              <TextLink href={href}>
                <span>
                  {label}
                  <small>{detail}</small>
                </span>
                <InlineArrow />
              </TextLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
