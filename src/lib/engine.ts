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

// Espresso speeds me up, matcha calms me down, and beer does what beer does.
export const DRINKS = [
  { id: "espresso", name: "Espresso" },
  { id: "matcha", name: "Matcha" },
  { id: "beer", name: "Beer" },
];

// Fired by the desk when my hand finishes a drawing.
export const DESK_DRAWN = "desk:drawn";
export const PEN_CHOSEN = "desk:pen"; // a different pen was loaded under the hood

export const engine = {
  arm: 0, // how far the motor has pushed my drawing arm, in degrees
  // Where my arm pieces are turned right now, in degrees as the page turns them
  // (clockwise). The bay reads these so its gears show what the arm is really doing.
  shoulder: 0,
  fore: 0, // the forearm's angle on the page, which is also the elbow shaft's: the belt is 1:1
  left: 0,
  ideas: 0, // drawings I owe
  pick: "surprise",
  pen: "pencil",
  drink: "espresso",
  open: false, // the hood
  sip: false, // the cup servo was pressed: take a sip once the hood shuts
};
