// What's under the hood. The hood sets it; the hero reads it.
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

// Coffee speeds me up, matcha calms me down, and beer does what beer does.
export const DRINKS = [
  { id: "coffee", name: "Coffee" },
  { id: "matcha", name: "Matcha" },
  { id: "beer", name: "Beer" },
];

export const engine = {
  turn: 0, // how far the motor has gone around, in radians
  arm: 0, // how far it's pushed my drawing arm, in degrees
  ideas: 0, // drawings I owe
  pick: "surprise",
  pen: "marker",
  drink: "coffee",
};
