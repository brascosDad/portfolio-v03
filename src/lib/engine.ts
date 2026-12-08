// What's under the hood. The hood and the pens set it; the hero reads it.
export const PICKS = [
  { id: "seahorse", name: "Seahorse" },
  { id: "cylon", name: "Cylon" },
  { id: "surprise", name: "Surprise me" },
  { id: "lure", name: "Fishing lure" },
  { id: "logos", name: "Logos" },
];

export const PENS = [
  { id: "marker", name: "Paint marker" },
  { id: "ballpoint", name: "Ballpoint" },
  { id: "pencil", name: "Pencil" },
  { id: "highlighter", name: "Highlighter" },
];

export const engine = {
  turn: 0, // how far the big gear has gone around, in radians
  arm: 0, // how far the crank has pushed my drawing arm, in degrees
  ideas: 0, // drawings I owe
  pick: "surprise", // what the dial says to draw
  pen: "marker",
};
