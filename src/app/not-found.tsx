import { ButtonLink } from "@/components/button-link";

export default function NotFound() {
  return (
    <div className="page flex min-h-[80svh] flex-col items-start justify-center">
      <p className="text-eyebrow uppercase text-text-muted">Page not found</p>
      <h1 className="mt-10 text-h1 text-text-primary">Nothing under this hood.</h1>
      <p className="mt-10 max-w-[34em] text-body text-text-muted">The link may be old, or the page may have moved.</p>
      <ButtonLink href="/" className="mt-30">
        See my work
      </ButtonLink>
    </div>
  );
}
