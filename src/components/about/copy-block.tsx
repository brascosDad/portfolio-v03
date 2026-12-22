import { about } from "@/data/about";

// One of the page's four short pieces of copy. The last one carries the email button.
export function CopyBlock({ id, className, titled = true }: { id: keyof typeof about.blocks; className?: string; titled?: boolean }) {
  const { heading, text } = about.blocks[id];
  return (
    <div className={className}>
      <h2 className={titled ? "text-body font-bold" : "sr-only"}>{heading}</h2>
      <p className="mt-5 text-small">{text}</p>
      {id === "connect" && (
        <a
          href={`mailto:${about.email}`}
          className="mt-15 inline-flex rounded-sm bg-accent px-15 py-10 text-small font-bold text-bg-primary hover:bg-accent-hover"
        >
          Send me an email
        </a>
      )}
    </div>
  );
}
