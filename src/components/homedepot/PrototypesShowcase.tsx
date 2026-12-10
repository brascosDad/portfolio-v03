"use client";

import { ApplyFlowPrototype } from "./ApplyFlowPrototype";
import { ProfileBuilderPrototype } from "./ProfileBuilderPrototype";
import { Caption } from "../caption";
import { InteractiveCue } from "../interactive-cue";
import { PhoneFrame, ResponsivePhone } from "../phone-frame";
import { trackPrototypeInteraction } from "@/lib/analytics";

const handleHomeDepotInteraction = () => trackPrototypeInteraction("homedepot");

// The two that tested best, in the same phones as on the home page
export function PrototypesShowcase() {
  return (
    <div className="cutout px-20 pt-80 pb-40 md:px-40 md:pt-100 md:pb-50" data-color="homedepot">
      <span className="grain" />
      <InteractiveCue hint="Both phones work" />
      <div className="relative flex flex-col items-start justify-center gap-40 lg:flex-row lg:gap-60">
        <div className="mx-auto flex w-full max-w-[340px] flex-col items-center">
          <ResponsivePhone>
            <div onClick={handleHomeDepotInteraction}>
              <PhoneFrame>
                <ApplyFlowPrototype />
              </PhoneFrame>
            </div>
          </ResponsivePhone>
          <Caption className="mt-20 w-full" label="Apply flow.">
            Shows how new a job is, and how many spots are left.
          </Caption>
        </div>
        <div className="mx-auto flex w-full max-w-[340px] flex-col items-center">
          <ResponsivePhone>
            <div onClick={handleHomeDepotInteraction}>
              <PhoneFrame>
                <ProfileBuilderPrototype />
              </PhoneFrame>
            </div>
          </ResponsivePhone>
          <Caption className="mt-20 w-full" label="Profile builder.">
            The strongest result of the study.
          </Caption>
        </div>
      </div>
    </div>
  );
}
