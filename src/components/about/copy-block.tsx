import { about } from "@/data/about";
import { siteData } from "@/data/site";
import { ButtonLink } from "@/components/button-link";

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
        <ButtonLink
          href={`mailto:${siteData.email}`}
          className="mt-15 whitespace-nowrap"
        >
          Send me an email
        </ButtonLink>
      )}
    </div>
  );
}
