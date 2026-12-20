import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Container, SkipLink, TextLink } from "@/components/ui/primitives";
import { ThemeSwitcher } from "@/components/ui/theme";
import { Wordmark } from "@/components/brand/mark";
import { primaryNav } from "@/config/routes";
import { emailHref, owner, whatsappHref } from "@/content/owner";
import { Navigation } from "./navigation";
import {
  optionalPublishedSection,
  usesPublishedContent,
} from "@/features/cms/public-content";
import "@/styles/shell.css";

export async function Shell({ children }: { children: ReactNode }) {
  const [profile, settings, links] = await Promise.all([
    optionalPublishedSection("PROFILE").catch(() => undefined),
    optionalPublishedSection("SETTINGS").catch(() => undefined),
    optionalPublishedSection("SOCIAL_LINKS").catch(() => undefined),
  ]);
  const email = usesPublishedContent
    ? links?.find((link) => link.label === "Email")
    : { href: emailHref };
  const whatsapp = usesPublishedContent
    ? links?.find((link) => link.label === "WhatsApp")
    : { href: whatsappHref };
  const linkedin = usesPublishedContent
    ? links?.find((link) => link.label === "LinkedIn")?.href
    : owner.links.LinkedIn;
  const github = usesPublishedContent
    ? links?.find((link) => link.label === "GitHub")?.href
    : owner.links.GitHub;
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
              <p className="footer-statement">
                {settings?.footer ??
                  profile?.statement ??
                  (usesPublishedContent ? "" : owner.statement)}
              </p>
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
              {email && (
                <TextLink href={email.href}>
                  {profile?.email ??
                    (usesPublishedContent ? "Email" : owner.email)}
                </TextLink>
              )}
              {whatsapp && (
                <TextLink href={whatsapp.href}>
                  WhatsApp{" "}
                  {profile?.whatsapp ??
                    (usesPublishedContent ? "" : owner.whatsapp)}
                </TextLink>
              )}
              <div>
                {linkedin && (
                  <TextLink href={linkedin}>
                    LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
                  </TextLink>
                )}
                {github && (
                  <TextLink href={github}>
                    GitHub <ArrowUpRight size={14} aria-hidden="true" />
                  </TextLink>
                )}
              </div>
            </div>
          </div>
          <div className="footer-baseline">
            <p>
              © {new Date().getFullYear()}{" "}
              {profile?.name ?? (usesPublishedContent ? "MNH" : owner.name)}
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
