import Image from "next/image";
import { siteData } from "@/data/site";
import { Window } from "@/components/window";
import { Contact } from "./contact";

// Option 3. Mostly pictures: me, cut out like the hero, with a line or two each.
export function Cutouts() {
  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-20">
      <Window className="flex flex-col justify-between md:col-span-12 md:min-h-[560px] md:flex-row-reverse">
        <div className="p-20 md:w-1/2 md:self-center md:p-40">
          <h1 className="text-h1 text-text-primary">
            I&rsquo;ve always built things.<br />The materials just changed.
          </h1>
          <p className="mt-20 max-w-[28em] text-body text-text-primary">{siteData.bio}</p>
        </div>
        <Image
          src="/about/sunglasses.webp"
          alt="Ernest in aviator sunglasses, hand on his chin, looking up"
          width={620}
          height={651}
          priority
          className="h-auto w-[88%] max-w-[500px] self-start about-cafe md:w-1/2 md:self-end"
        />
      </Window>

      <Window className="flex flex-col justify-between md:col-span-7 md:min-h-[600px]">
        <div className="p-20 md:p-40">
          <h2 className="text-h2 text-text-primary">Off the clock</h2>
          <p className="mt-10 max-w-[30em] text-body text-text-primary">
            Tennis, soccer, hiking with my family, or out on the water.
          </p>
        </div>
        <Image
          src="/about/boat.webp"
          alt="Ernest rowing in an orange life vest"
          width={1100}
          height={704}
          sizes="(min-width: 768px) 58vw, 100vw"
          className="h-auto w-full about-cafe"
        />
      </Window>
      <Window className="min-h-[460px] md:col-span-5 md:min-h-[600px]">
        <div className="relative z-10 p-20 md:p-40">
          <h2 className="max-w-[7em] text-h2 text-text-primary">Plays well with others</h2>
        </div>
        <Image
          src="/hero/ernest-guitar.webp"
          alt="Ernest singing and playing an electric guitar"
          width={951}
          height={1960}
          sizes="(min-width: 768px) 40vw, 90vw"
          className="absolute left-[22%] top-60 h-auto w-[82%] max-w-none about-cafe md:top-80"
        />
      </Window>

      <div className="grid gap-40 py-40 md:col-span-12 md:grid-cols-2 md:gap-60 md:py-60">
        <div>
          <h2 className="text-h2 text-text-primary">How I got here</h2>
          <p className="mt-10 max-w-[34em] text-body text-text-primary">
            I started out designing physical things: cameras for children, lancing devices for diabetes patients,
            bassinets for babies. In 2014, a coding bootcamp showed me exactly what I wanted to do with my career. That
            led me to UX, and I haven&rsquo;t looked back.
          </p>
        </div>
        <div>
          <h2 className="text-h2 text-text-primary">How I work now</h2>
          <p className="mt-10 max-w-[34em] text-body text-text-primary">
            I work alongside AI tools, primarily Claude and Claude Code, and I can take a brief from concept to a working,
            deployed product.
          </p>
        </div>
      </div>
      <Window className="p-20 md:col-span-12 md:p-40"><Contact /></Window>
    </div>
  );
}
