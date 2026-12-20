import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Monogram } from "@/components/brand/mark";
import { TextLink } from "@/components/ui/primitives";
import { type Project, projectGroups } from "./catalog";

export function ProjectUniverse({
  projects,
}: {
  projects: readonly Project[];
}) {
  return (
    <section className="universe" aria-labelledby="universe-title">
      <h2 id="universe-title" className="sr-only">
        Explore the project universe
      </h2>
      <fieldset className="universe-controls">
        <legend className="sr-only">Filter project categories</legend>
        <div className="universe-map">
          <svg
            viewBox="0 0 400 280"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="universe-spokes"
          >
            <path d="M200 140 95 55M200 140 305 55M200 140 95 225M200 140 305 225" />
            <ellipse cx="200" cy="140" rx="172" ry="120" />
          </svg>
          <div className="universe-hub" aria-hidden="true">
            <Monogram />
            <span>MNH</span>
          </div>
          {Object.entries(projectGroups).map(([key, label]) => (
            <label className="universe-node" data-node={key} key={key}>
              <input type="radio" name="project-category" value={key} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <label className="universe-all">
          <input
            type="radio"
            name="project-category"
            value="all"
            defaultChecked
          />
          <span>All categories</span>
        </label>
      </fieldset>
      <div className="universe-results" aria-label="Project previews">
        {Object.entries(projectGroups).map(([key, label]) => {
          const group = projects.filter((project) => project.group === key);
          return (
            <section
              className="universe-category"
              data-group={key}
              key={key}
              aria-labelledby={"category-" + key}
            >
              <h3 id={"category-" + key}>{label}</h3>
              {group.map((project) => (
                <details name="project-preview" key={project.slug}>
                  <summary>
                    <span>{project.title}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div className="universe-preview">
                    <p>{project.research?.summary}</p>
                    <p className="universe-role">
                      {project.role} · {project.status}
                    </p>
                    <div className="professional-links">
                      <Link href={"/projects/" + project.slug} prefetch={false}>
                        Read {project.title} case study{" "}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                      {project.url && (
                        <TextLink href={project.url}>
                          Visit {project.title}
                        </TextLink>
                      )}
                    </div>
                  </div>
                </details>
              ))}
            </section>
          );
        })}
      </div>
    </section>
  );
}
