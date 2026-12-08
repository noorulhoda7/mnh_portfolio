import Link from "next/link";
import Image, { type ImageProps } from "next/image";
import type { ComponentProps, ReactNode } from "react";

export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={"container " + className} {...props} />;
}

export function Button({
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button">) {
  return <button className={"button " + className} type={type} {...props} />;
}

export function ActionLink({
  className = "",
  ...props
}: ComponentProps<typeof Link>) {
  return <Link className={"button " + className} {...props} />;
}

export function TextLink({
  href,
  ...props
}: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  const url = new URL(href);
  if (
    !["https:", "mailto:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error("Unsupported external link");
  }
  return <a {...props} className="text-link" href={url.href} />;
}

export function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {children && <div className="lede">{children}</div>}
    </header>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input className="field-control" {...props} />;
}
export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea className="field-control" {...props} />;
}
export function Select(props: ComponentProps<"select">) {
  return <select className="field-control" {...props} />;
}

export function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

export function Status({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "error";
}) {
  return (
    <span className="status" data-tone={tone}>
      {children}
    </span>
  );
}

export function Card(props: ComponentProps<"section">) {
  return <section className="card" {...props} />;
}

export function Divider() {
  return <hr className="divider" />;
}

export function Skeleton() {
  return <div className="skeleton" aria-hidden="true" />;
}

export function LoadingState({ title = "Loading" }: { title?: string }) {
  return (
    <div className="state" role="status">
      <p>{title}</p>
      <Skeleton />
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="state">
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}

export function ErrorState({
  title = "Something went wrong",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <section className="state" role="alert">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function ImageFrame({
  image,
  label,
}: {
  image?: ImageProps;
  label: string;
}) {
  return (
    <figure className="image-frame">
      {image ? (
        <Image {...image} alt={image.alt} />
      ) : (
        <div className="image-placeholder" aria-hidden="true" />
      )}
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export function SkipLink() {
  return (
    <a className="skip-link" href="#main-content">
      Skip to content
    </a>
  );
}
