"use client";
import { Button, Container, ErrorState } from "@/components/ui/primitives";

export default function RouteError({ retry }: { retry: () => void }) {
  return (
    <Container className="page">
      <ErrorState>
        <Button onClick={retry}>Try again</Button>
      </ErrorState>
    </Container>
  );
}
