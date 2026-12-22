import Image from "next/image";
import { clsx } from "clsx";
import { DeviceFrame } from "@/components/device-frame";
import { Window } from "@/components/window";
import { Contact } from "./contact";

const MADE = [
  { material: "Plastic", name: "Lego Camera", company: "Digital Blue", src: "/images/hardware/lego-camera.png", size: "w-[112%]" },
  { material: "Bristles", name: "QuikStyle Brush", company: "Goody", src: "/images/hardware/quikstyle-brush.png", size: "w-[92%]" },
  { material: "Fabric", name: "Baby Napper", company: "Graco", src: "/images/hardware/baby-napper.png", size: "w-[92%]" },
];

function Label({ material, children }: { material: string; children: React.ReactNode }) {
  return (
    <figcaption className="mt-10">
      <p className="text-h2 text-text-primary">{material}</p>
      <p className="text-small text-text-muted">{children}</p>
    </figcaption>
  );
}

// Option 2. The headline, shown: what I've made, in the order the materials changed.
export function Materials() {
  return (
    <div>
      <h1 className="text-h1 text-text-primary">
        I&rsquo;ve always built things.<br />The materials just changed.
      </h1>

      <div className="mt-30 grid grid-cols-2 gap-x-10 gap-y-30 md:mt-40 md:grid-cols-6 md:gap-x-20 md:gap-y-40">
        {MADE.map((m, i) => (
          <figure key={m.material} className={clsx("md:col-span-2", i === 2 && "col-span-2")}>
            <Window className={clsx("flex items-center justify-center", i === 2 ? "aspect-[4/3] md:aspect-square" : "aspect-square")}>
              <Image src={m.src} alt={m.name} width={500} height={500} priority className={clsx("h-full max-w-none object-contain", m.size)} />
            </Window>
            <Label material={m.material}>{m.name}, {m.company}</Label>
          </figure>
        ))}
        <figure className="col-span-2 md:col-span-6">
          <Window className="px-20 pt-30 md:px-80 md:pt-80">
            <div className="mx-auto max-w-[920px]">
              <DeviceFrame kind="desktop" crop>
                <Image src="/about/booking.webp" alt="The Yonas Media booking tool: every artist's dates in one calendar" width={1542} height={964} sizes="(min-width: 768px) 900px, 90vw" />
              </DeviceFrame>
            </div>
          </Window>
          <Label material="Code">Booking tool, Yonas Media</Label>
        </figure>
      </div>

      <div className="mt-60 grid gap-40 border-t border-border pt-40 md:mt-80 md:grid-cols-2 md:gap-60 md:pt-60">
        <div>
          <h2 className="text-h2 text-text-primary">How I got here</h2>
          <p className="mt-10 max-w-[34em] text-body text-text-primary">
            In 2014, I was a mechanical engineer at Coca-Cola Freestyle when I was introduced to a coding bootcamp. For
            the first time, I could see exactly what I wanted to do with my career. That curiosity led me to UX, and I
            haven&rsquo;t looked back.
          </p>
        </div>
        <div>
          <h2 className="text-h2 text-text-primary">How I work now</h2>
          <p className="mt-10 max-w-[34em] text-body text-text-primary">
            I work alongside AI tools, primarily Claude and Claude Code, and I can take a brief from concept to a working,
            deployed product. I still care about whether it holds up in the real world.
          </p>
        </div>
        <div>
          <h2 className="text-h2 text-text-primary">Off the clock</h2>
          <p className="mt-10 max-w-[34em] text-body text-text-primary">
            You&rsquo;ll find me on a tennis court or soccer field near Candler Park, hiking with my family, or on the
            front porch with my acoustic guitar.
          </p>
        </div>
        <Contact />
      </div>
    </div>
  );
}
