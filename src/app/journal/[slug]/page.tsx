import { notFound } from "next/navigation";

// Journal detail pages are reserved for published entries.
export default function JournalEntry(): never {
  notFound();
}
