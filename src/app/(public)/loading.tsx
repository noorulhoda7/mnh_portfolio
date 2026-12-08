import { Container, LoadingState } from "@/components/ui/primitives";

export default function Loading() {
  return (
    <Container className="page">
      <LoadingState title="Loading page" />
    </Container>
  );
}
