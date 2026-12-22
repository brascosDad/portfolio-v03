import { about } from "@/data/about";
import { siteData } from "@/data/site";

interface CopyBlockProps {
  id: keyof typeof about.blocks;
}

// One of the page's four short pieces of copy. The last one carries the email button.
export function CopyBlock({ id }: CopyBlockProps) {
  const { heading, text } = about.blocks[id];
  return (
    <div>
      <h2 className="text-body font-bold">{heading}</h2>
      <p className="mt-5 text-small">{text}</p>
      {id === "connect" && (
        <a
          href={`mailto:${siteData.email}`}
          className="mt-15 inline-flex whitespace-nowrap rounded-sm bg-accent-bold px-20 py-10 text-body font-bold text-bg-primary hover:bg-accent-bold-hover"
        >
          Send me an email
        </a>
      )}
    </div>
  );
}
