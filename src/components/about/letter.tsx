import Image from "next/image";
import { siteData } from "@/data/site";
import { Window } from "@/components/window";
import { Contact } from "./contact";

// Option 1. One portrait, one column of words, nothing else.
export function Letter() {
  return (
    <div className="grid gap-30 md:grid-cols-12 md:gap-60">
      <div className="md:col-span-5">
        <Window className="aspect-[4/5] max-h-[520px] w-full md:sticky md:top-100 md:max-h-[calc(100vh-140px)]">
          <Image
            src="/about/sunglasses.webp"
            alt="Ernest in aviator sunglasses, hand on his chin, looking up"
            width={620}
            height={651}
            priority
            className="absolute bottom-0 left-0 h-auto w-full max-w-[560px] about-cafe"
          />
        </Window>
      </div>
      <div className="md:col-span-7 md:py-40">
        <h1 className="text-h1 text-text-primary">
          I&rsquo;ve always built things.<br />The materials just changed.
        </h1>
        <div className="mt-30 max-w-[34em] space-y-20 text-body text-text-primary">
          <p>{siteData.bio}</p>
          <p>
            Before interfaces, I designed physical things: cameras for children, lancing devices for diabetes patients,
            bassinets and pack-and-plays for babies. I still think about products as systems, how they make people feel,
            and whether they hold up in the real world.
          </p>
          <p>
            In 2014, I was a mechanical engineer at Coca-Cola Freestyle when I was introduced to a coding bootcamp. For
            the first time, I could see exactly what I wanted to do with my career. That curiosity led me to UX, and I
            haven&rsquo;t looked back.
          </p>
          <p>
            Now I work alongside AI tools, primarily Claude and Claude Code, and I can take a brief from concept to a
            working, deployed product.
          </p>
          <p>
            Off the clock, you&rsquo;ll find me on a tennis court or soccer field near Candler Park, hiking with my
            family, or on the front porch with my acoustic guitar.
          </p>
        </div>
        <div className="mt-60"><Contact /></div>
      </div>
    </div>
  );
}
