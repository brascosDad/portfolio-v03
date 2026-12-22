import { Window } from "@/components/window";
import { CopyBlock } from "./copy-block";
import { AboutPhoto } from "./photo";

const note = "raised relative z-10 p-20 text-text-primary";

// Option 2. Two photos, offset, with the words on paper notes laid across them.
export function Notes() {
  return (
    <div className="about-screen about-notes">
      <Window className="about-notes-row"><AboutPhoto name="rowing" className="object-[50%_20%]" /></Window>
      <Window className="about-notes-stage"><AboutPhoto name="stage" className="object-[10%_10%]" /></Window>
      <h1 className="about-notes-title text-h1 text-text-primary">I&rsquo;ve always built things.<br />The materials just changed.</h1>
      <CopyBlock id="got" className={`${note} about-notes-a`} />
      <CopyBlock id="now" className={`${note} about-notes-b`} />
      <CopyBlock id="off" className={`${note} about-notes-c`} />
      <CopyBlock id="connect" className={`${note} about-notes-d`} />
    </div>
  );
}
