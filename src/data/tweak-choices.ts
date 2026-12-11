// Every swap in the Tweak panel: a token and the values it can take. The panel shows
// these, and the tests flip through every one to make sure none of them breaks a page.
export const CHOICES = [
  { title: "Card: company and years", token: "--card-meta-place", options: { Above: "above", Below: "below", Beside: "beside" } },
  { title: "Card: company and years size", token: "--card-meta-size", options: { Small: "var(--text-small)", Body: "var(--text-body)" } },
  { title: "Card: company and years weight", token: "--card-meta-weight", options: { Regular: "400", Bold: "700" } },
  { title: "Card: space between company and years", token: "--card-meta-space", options: { Tight: "var(--spacing-5)", Normal: "var(--spacing-10)", Wide: "var(--spacing-15)", Wider: "var(--spacing-20)" } },
  { title: "Home Depot: where the work was", token: "--sprint", options: { "Sprint board": "board", Boxes: "boxes" } },
  { title: "Home Depot: what didn’t ship", token: "--didnt-ship", options: { "Pick a concept": "concepts", Redacted: "redacted", Plain: "plain", Hood: "hood" } },
  { title: "Interactive pieces: how they say so", token: "--interactive-cue", options: { "White pill": "pill", "Orange ink": "ink", "Old pulse": "pulse", Nothing: "none" } },
  { title: "Yonas: under the monitor", token: "--yonas-detail", options: { "Leftover tasks": "tasks", Calendar: "calendar" } },
  { title: "Yonas sketches", token: "--sketches", options: { "Side by side": "row", Carousel: "carousel" } },
  { title: "Cardlytics match key", token: "--cardlytics-key", options: { "Shown, still": "key", "Splits into fields": "split", Off: "off" } },
  { title: "Cardlytics tool", token: "--cardlytics-theme", options: { "Light, then dark, then light": "both", Light: "light", Dark: "dark" } },
  { title: "Autotrader card", token: "--autotrader-srp", options: { "Rebuilt in code": "code", "Old video": "video" } },
  { title: "Autotrader: what the data told us", token: "--at-data", options: { Rebuilt: "rebuilt", "Rebuilt, make and model marked": "marked", "Old video": "video" } },
  { title: "Case study backgrounds", token: "--card-color", options: { Gray: "0", "Soft glow": "1", "Solid color": "2" } },
  { title: "Designer and builds", token: "--word-toys", options: { "Underlined by hand": "2", Plain: "0", "Typefaces and blocks": "1" } },
  { title: "Leftover tasks ripple", token: "--task-ripple", options: { "Fill only": "fill", Whisper: "whisper", Soft: "soft", Bold: "bold" } },
  { title: "Hero background", token: "--hero-bg", options: { Nothing: "none", "Blueprint grid": "grid", "Crop marks": "marks", "Orange rings": "rings" } },
  { title: "Finished drawings", token: "--desk-pile", options: { "Slide off": "0", "Pile up": "1" } },
  { title: "Hood handle size", token: "--hood-size", options: { Small: "0.65", Medium: "0.8", Large: "1" } },
];
