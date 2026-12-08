import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Container, SkipLink, TextLink } from "@/components/ui/primitives";
import { ThemeSwitcher } from "@/components/ui/theme";
import { Wordmark } from "@/components/brand/mark";
import { primaryNav } from "@/config/routes";
import { emailHref, owner, whatsappHref } from "@/content/owner";
import { Navigation } from "./navigation";
import "@/styles/shell.css";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <header className="signature-header">
        <Container className="signature-header-inner">
          <Link
            href="/"
            prefetch={false}
            className="brand-link"
            aria-label="MNH home"
          >
            <Wordmark />
          </Link>
          <Navigation />
          <ThemeSwitcher />
        </Container>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="signature-footer">
        <Container>
          <div className="footer-editorial">
            <div>
              <Link
                href="/"
                prefetch={false}
                className="brand-link"
                aria-label="MNH home"
              >
                <Wordmark />
              </Link>
              <p className="footer-statement">{owner.statement}</p>
            </div>
            <nav aria-label="Footer" className="footer-directory">
              {primaryNav
                .filter(({ href }) => href !== "/")
                .map(({ href, label }) => (
                  <Link key={href} href={href} prefetch={false}>
                    {label}
                  </Link>
                ))}
              <Link href="/privacy" prefetch={false}>
                Privacy
              </Link>
            </nav>
            <div className="footer-contact">
              <TextLink href={emailHref}>{owner.email}</TextLink>
              <TextLink href={whatsappHref}>WhatsApp {owner.whatsapp}</TextLink>
              <div>
                <TextLink href={owner.links.LinkedIn}>
                  LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
                </TextLink>
                <TextLink href={owner.links.GitHub}>
                  GitHub <ArrowUpRight size={14} aria-hidden="true" />
                </TextLink>
              </div>
            </div>
          </div>
          <div className="footer-baseline">
            <p>
              © {new Date().getFullYear()} {owner.name}
            </p>
            <a href="#">
              Back to top <ArrowUp size={15} aria-hidden="true" />
            </a>
          </div>
        </Container>
      </footer>
    </>
  );
}
