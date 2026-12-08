import {
  ActionLink,
  Container,
  SectionHeading,
} from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Container className="page">
      <SectionHeading title="Page unavailable">
        <p>The requested page could not be found.</p>
      </SectionHeading>
      <ActionLink href="/">Back to home</ActionLink>
    </Container>
  );
}
