import burrata from "@/assets/menu/burrata.webp";
import arancini from "@/assets/menu/arancini.webp";
import chickenRice from "@/assets/menu/chicken-rice.webp";
import shortRib from "@/assets/menu/short-rib.webp";
import ribeye from "@/assets/menu/ribeye.webp";
import lambCutlets from "@/assets/menu/lamb-cutlets.webp";
import seafoodPlatter from "@/assets/menu/seafood-platter.webp";
import seaBass from "@/assets/menu/sea-bass.webp";
import margherita from "@/assets/menu/margherita.webp";
import trufflePizza from "@/assets/menu/truffle-pizza.webp";
import wagyuBurger from "@/assets/menu/wagyu-burger.webp";
import chickenBurger from "@/assets/menu/chicken-burger.webp";
import tagliatelle from "@/assets/menu/tagliatelle.webp";
import lobsterLinguine from "@/assets/menu/lobster-linguine.webp";
import chocolateDome from "@/assets/menu/chocolate-dome.webp";
import lemonTart from "@/assets/menu/lemon-tart.webp";
import spritz from "@/assets/menu/spritz.webp";
import yuzuCooler from "@/assets/menu/yuzu-cooler.webp";

const images: Record<string, string> = {
  burrata,
  arancini,
  "chicken-rice": chickenRice,
  "short-rib": shortRib,
  ribeye,
  "lamb-cutlets": lambCutlets,
  "seafood-platter": seafoodPlatter,
  "sea-bass": seaBass,
  margherita,
  "truffle-pizza": trufflePizza,
  "wagyu-burger": wagyuBurger,
  "chicken-burger": chickenBurger,
  tagliatelle,
  "lobster-linguine": lobsterLinguine,
  "chocolate-dome": chocolateDome,
  "lemon-tart": lemonTart,
  spritz,
  "yuzu-cooler": yuzuCooler,
};

export function dishImage(id: string): string | undefined {
  return images[id];
}
