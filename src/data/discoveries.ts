export type DiscoveryId =
  | "xray"
  | "menu"
  | "kinetic"
  | "loupe"
  | "scale"
  | "theme"
  | "zoom"
  | "studio"
  | "lost"
  | "reel";

export type InkLetter = "H" | "A" | "S" | "I" | "B";

export const INK_LETTERS: InkLetter[] = ["H", "A", "S", "I", "B"];

export interface DiscoveryMeta {
  id: DiscoveryId;
  title: string;
  hint: string;
}

export const discoveries: DiscoveryMeta[] = [
  { id: "xray", title: "Blueprint vision", hint: "Turned on X-ray mode." },
  { id: "menu", title: "Opened the index", hint: "Opened the menu." },
  { id: "kinetic", title: "Kinetic type", hint: "Move the pointer through a large heading." },
  { id: "loupe", title: "Swept the reticle", hint: "Drag a node around the hero canvas." },
  { id: "scale", title: "Scrubbed the edge", hint: "Grab the scroll scale on the right-hand edge." },
  { id: "theme", title: "Shifted the light", hint: "Changed the colour scheme (Light / Dark)." },
  { id: "zoom", title: "Completed the build", hint: "Built the button in “The build” and clicked it." },
  { id: "studio", title: "Read the room", hint: "On /about, scroll through the whole room." },
  { id: "lost", title: "Off the map", hint: "Visit an address that does not exist (404)." },
];
