import type { ReactNode } from "react";
import "@/styles/identity.css";

export default function IdentityLayout({ children }: { children: ReactNode }) {
  return <div className="identity-page">{children}</div>;
}
