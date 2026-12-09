import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { internship, education } from "@/content/professional";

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

export function EmploymentRecord() {
  return (
    <>
      <p className="eyebrow">{internship.period}</p>
      <h3>
        {internship.role} · {internship.employer}
      </h3>
      <p>
        Worked as a Flutter developer intern on a production mobile application.
      </p>
      <ProfessionalLink href={internship.href}>
        PetBasket case study
      </ProfessionalLink>
    </>
  );
}

export function EducationRecord() {
  return (
    <>
      <h3>{education.institution}</h3>
      <p>{education.degree}</p>
      <p>{education.years}</p>
    </>
  );
}

export function ProfessionalLedger({ children }: { children: ReactNode }) {
  return <div className="professional-ledger">{children}</div>;
}
