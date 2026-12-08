import { notFound } from "next/navigation";

export const metadata = { robots: { index: false, follow: false } };

// Fail closed for every administrative subpath until a verified session and role gate exists.
export default function AdminUnavailable(): never {
  notFound();
}
