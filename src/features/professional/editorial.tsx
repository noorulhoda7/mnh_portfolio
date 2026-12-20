import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  internship as fixtureInternship,
  education as fixtureEducation,
} from "@/content/professional";
import { publishedSection } from "@/features/cms/public-content";

export function ProfessionalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} prefetch={false} className="professional-link">
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
}

export async function EmploymentRecord() {
  const internship = await publishedSection("EXPERIENCE", {
    ...fixtureInternship,
    responsibilities: undefined,
  });
  return (
    <>
      <p className="eyebrow">{internship.period}</p>
      <h3>
        {internship.role} · {internship.employer}
      </h3>
      <p>
        {internship.responsibilities?.join(" ") ??
          "Worked as a Flutter developer intern on a production mobile application."}
      </p>
      <ProfessionalLink href={internship.href}>
        PetBasket case study
      </ProfessionalLink>
    </>
  );
}

export async function EducationRecord() {
  const education = await publishedSection("EDUCATION", {
    ...fixtureEducation,
    description: undefined,
    grade: undefined,
    specialization: undefined,
  });
  return (
    <>
      <h3>{education.institution}</h3>
      <p>{education.degree}</p>
      <p>{education.years}</p>
      {education.specialization && <p>{education.specialization}</p>}
      {education.grade && <p>{education.grade}</p>}
      {education.description && <p>{education.description}</p>}
    </>
  );
}

export function ProfessionalLedger({ children }: { children: ReactNode }) {
  return <div className="professional-ledger">{children}</div>;
}
