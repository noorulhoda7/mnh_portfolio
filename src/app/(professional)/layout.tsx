import type { ReactNode } from "react";
import "@/styles/professional.css";
export default function ProfessionalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="professional-page">{children}</div>;
}
