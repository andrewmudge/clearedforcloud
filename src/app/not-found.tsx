import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="py-24 sm:py-32">
      <p className="label-mono">404</p>
      <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-muted">
        That page does not exist, or it has moved. The case studies are a good
        place to start.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/projects">See the case studies</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Home
        </ButtonLink>
      </div>
    </Container>
  );
}
