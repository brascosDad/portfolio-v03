import { hardware } from "@/data/hardware";
import { HardwareCard } from "./hardware-card";

export function HardwareSection() {
  return (
    <section id="hardware" className="page bg-bg-primary">
      <h2 className="text-eyebrow uppercase text-text-secondary">
        Beyond the Screen
      </h2>
      <div className="mt-(--section-title-gap) grid gap-20 sm:grid-cols-2 lg:grid-cols-3">
        {hardware.map((item) => (
          <HardwareCard key={item.name} item={item} />
        ))}
      </div>
    </section>
  );
}
