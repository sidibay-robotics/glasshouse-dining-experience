// Scroll positions (0 to 1 through the walkthrough) where the camera rests.
export const STOPS = [0, 0.17, 0.34, 0.5, 0.65, 0.8] as const;

/** From here on the camera is at the table and dishes can be picked. */
export const TABLE_FROM = 0.76;

export const STAGES = [
  { label: "Arrival", title: "The pavilion", text: "A floating roof over a hall of glass, set between two reflecting pools." },
  { label: "Exterior", title: "Glass and light", text: "Slender silver columns, a canopy of soft teal light and gardens on every side." },
  { label: "Entrance", title: "Step inside", text: "A single portal of brushed metal opens onto the hall." },
  { label: "Reception", title: "Welcome", text: "A curved pearl desk beneath a constellation of glass lights." },
  { label: "Dining room", title: "The hall", text: "Round tables on a mirrored floor, arranged around the centre of the room." },
  { label: "The table", title: "Choose from the table", text: "Turn the table and pick a dish." },
] as const;

export function stageFor(progress: number): number {
  let best = 0;
  let bestDistance = Infinity;
  STOPS.forEach((stop, i) => {
    const d = Math.abs(progress - stop);
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  });
  if (progress >= TABLE_FROM) return STOPS.length - 1;
  return best;
}
