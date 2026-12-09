"use client";

import { ApplyFlowPrototype } from "./ApplyFlowPrototype";
import { ProfileBuilderPrototype } from "./ProfileBuilderPrototype";
import { Caption } from "../caption";
import { trackPrototypeInteraction } from "@/lib/analytics";

const handleHomeDepotInteraction = () => trackPrototypeInteraction("homedepot");

export function PrototypesShowcase() {
  return (
    <div>
      <div className="flex flex-col lg:flex-row gap-40 lg:gap-60 items-start justify-center">
        <div className="flex flex-col items-center w-full max-w-[360px]">
          <div onClick={handleHomeDepotInteraction}>
            <ApplyFlowPrototype />
          </div>
          <Caption className="mt-10 w-full" label="Apply flow.">
            Shows how new a job is, and how many spots are left.
          </Caption>
        </div>
        <div className="flex flex-col items-center w-full max-w-[360px]">
          <div onClick={handleHomeDepotInteraction}>
            <ProfileBuilderPrototype />
          </div>
          <Caption className="mt-10 w-full" label="Profile builder.">
            The strongest result of the study.
          </Caption>
        </div>
      </div>
    </div>
  );
}
