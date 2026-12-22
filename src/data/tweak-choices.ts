// Every swap in the Tweak panel: a token and the values it can take. The panel shows
// these, and the tests flip through every one to make sure none of them breaks a page.
// Only what's being decided right now. Everything settled lives in globals.css.
export const CHOICES: { title: string; token: string; options: Record<string, string> }[] = [
  { title: "Letters behind me", token: "--about-tuck", options: { None: "0", "Last L": "1", "Both Ls": "2", Everything: "3" } },
  { title: "Words up from the bottom", token: "--about-words-bottom", options: { "30": "30px", "40": "40px", "50": "50px", "60": "60px", "80": "80px" } },
];
