import { siteData } from "@/data/site";

export function Contact() {
  return (
    <div>
      <h2 className="text-h2 text-text-primary">Let&rsquo;s connect</h2>
      <p className="mt-10 max-w-[34em] text-body text-text-primary">
        The moment when something complicated becomes simple: that&rsquo;s what drives me. If that sounds like someone
        worth talking to, I&rsquo;d love to hear from you.
      </p>
      <a
        href={`mailto:${siteData.email}`}
        className="mt-20 inline-flex rounded-sm bg-accent px-20 py-10 text-body font-bold text-bg-primary hover:bg-accent-hover"
      >
        Send me an email
      </a>
    </div>
  );
}
