import type { Metadata } from "next";
import Image from "next/image";
import { clsx } from "clsx";
import { siteData } from "@/data/site";
import { WaveField } from "@/components/wave-field";
import { Window } from "@/components/window";

export const metadata: Metadata = {
  title: "About — Ernest Son",
  description:
    "Ernest Son — Lead Product Designer in Atlanta, GA. From mechanical engineering to product design.",
};

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  position?: string;
  origin?: string;
  priority?: boolean;
}

function Photo({ src, alt, className, position = "center", origin, priority }: PhotoProps) {
  return (
    <Window className={clsx("min-h-[260px]", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(min-width: 768px) 50vw, 100vw"
        data-wave-origin={origin}
        className="object-cover"
        style={{ objectPosition: position }}
      />
    </Window>
  );
}

function Story({ heading, children, className }: { heading: string; children: React.ReactNode; className?: string }) {
  return (
    <Window waves className={clsx("p-20 md:p-30 lg:p-40", className)}>
      <div className="relative">
        <h2 className="text-h2 text-text-primary">{heading}</h2>
        <div className="mt-10 md:mt-20 max-w-[38em] space-y-20 text-body text-text-primary">{children}</div>
      </div>
    </Window>
  );
}

export default function AboutPage() {
  return (
    <WaveField reach={1.2} className="page pt-60 pb-60 md:pt-80">
      <div className="grid gap-10 md:grid-cols-12 md:gap-20">
        <Window waves className="flex min-h-[320px] p-20 md:col-span-7 md:min-h-[460px] md:p-30 lg:p-40">
          <div className="relative flex flex-col justify-between gap-40">
            <div>
              <p className="text-eyebrow uppercase text-text-muted">{siteData.title} in Atlanta</p>
              <h1 className="mt-10 max-w-[12em] text-h1 text-text-primary">
                I&rsquo;ve always built things. The materials just changed.
              </h1>
            </div>
            <p className="max-w-[34em] text-body text-text-primary">{siteData.bio}</p>
          </div>
        </Window>
        <Photo src="/about/hiking.png" alt="Ernest standing on a rocky overlook" position="66% center" priority className="md:col-span-5" />

        <Photo src="/about/guitar.png" alt="Ernest playing an acoustic guitar" position="30% center" origin="0.45,0.72" className="md:col-span-5" />
        <Story heading="How I got here" className="md:col-span-7">
          <p>
            Before I was designing interfaces, I was designing physical things. Cameras for children, lancing devices
            for diabetes patients, bassinets and pack-and-plays for babies. That background continues to shape how I
            work: how I think about products as systems, how they make people feel, and whether a product holds up in
            the real world.
          </p>
          <p>
            In 2014, I was a mechanical engineer at Coca-Cola Freestyle when I was introduced to a coding bootcamp.
            Creating things using Ruby on Rails was contagious and revelatory. For the first time, I could see exactly
            what I wanted to do with my career. That curiosity led me to UX, and I haven&rsquo;t looked back.
          </p>
        </Story>

        <Story heading="How I work now" className="md:col-span-7">
          <p>
            Lately I&rsquo;ve been diving deeper into the build itself. Working alongside AI tools, primarily Claude
            and Claude Code, has changed how I move from research to production. I can take a brief from concept to a
            working, deployed product.
          </p>
          <p>
            I design systems that people and AI agents can both follow. The rules come from watching how people
            actually work. Tests make sure the rules are followed. And I build enough of the product myself to know
            where the rules break.
          </p>
        </Story>
        <Window className="flex min-h-[320px] items-center justify-center p-20 md:col-span-5">
          {/* The same café photo as the hero, at rest: no torn edge, no squiggle */}
          <Image
            src="/about/cafe.webp"
            alt="Ernest at a café table, drawing in a notebook, a coffee beside him"
            width={1023}
            height={1100}
            className="h-auto w-full max-w-[420px] about-cafe"
          />
        </Window>

        <Photo src="/about/dogs.png" alt="Two dogs running" className="md:col-span-5" />
        <Story heading="Off the clock" className="md:col-span-7">
          <p>
            You&rsquo;ll find me on a tennis court or soccer field near Candler Park. On weekends, my family and I love
            to go hiking or just get the dogs out for a run. For a wind-down, I&rsquo;ll sit down at a drum kit or
            relax on the front porch with my acoustic guitar.
          </p>
        </Story>

        <Window waves className="p-20 md:col-span-12 md:p-30 lg:p-40">
          <div className="relative">
            <h2 className="text-h2 text-text-primary">Let&rsquo;s connect</h2>
            <p className="mt-10 max-w-[38em] text-body text-text-primary">
              The listening, the synthesis, the moment when something complicated becomes simple: that&rsquo;s what
              drives me. If that sounds like someone worth talking to, I&rsquo;d love to hear from you.
            </p>
            <a
              href={`mailto:${siteData.email}`}
              className="mt-20 inline-flex rounded-sm bg-accent px-20 py-10 text-body font-bold text-bg-primary hover:bg-accent-hover"
            >
              Send me an email
            </a>
          </div>
        </Window>
      </div>
    </WaveField>
  );
}
