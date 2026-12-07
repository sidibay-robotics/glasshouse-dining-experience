// Editable demonstration menu. Nothing here describes a real operating restaurant:
// replace names, prices (in pence), allergens and availability with the real menu.

export type Choice = { id: string; name: string; price: number };

export type OptionGroup = {
  id: string;
  name: string;
  type: "single" | "multi";
  required?: boolean;
  choices: Choice[];
};

export type CategoryId =
  | "starters"
  | "mains"
  | "grill"
  | "seafood"
  | "pizza"
  | "burgers"
  | "pasta"
  | "desserts"
  | "drinks";

export type MenuItem = {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  price: number;
  ingredients: string[];
  allergens: string[];
  dietary: string[];
  available: boolean;
  featured?: boolean;
  /** Shown as a 3D dish on the interactive table. */
  onTable?: boolean;
  optionGroups: OptionGroup[];
};

export const categories: { id: CategoryId; name: string; blurb: string }[] = [
  { id: "starters", name: "Starters", blurb: "Light plates to open the table" },
  { id: "mains", name: "Main Courses", blurb: "Signature kitchen plates" },
  { id: "grill", name: "Grilled Food", blurb: "Cooked over charcoal" },
  { id: "seafood", name: "Seafood", blurb: "Chilled and pan-roasted" },
  { id: "pizza", name: "Pizza", blurb: "Slow dough, fierce oven" },
  { id: "burgers", name: "Burgers", blurb: "Brioche, pressed to order" },
  { id: "pasta", name: "Pasta", blurb: "Rolled fresh each morning" },
  { id: "desserts", name: "Desserts", blurb: "From the pastry counter" },
  { id: "drinks", name: "Drinks", blurb: "Alcohol-free house serves" },
];

const sides: OptionGroup = {
  id: "sides",
  name: "Side dishes",
  type: "multi",
  choices: [
    { id: "fries", name: "Rosemary fries", price: 450 },
    { id: "greens", name: "Charred greens", price: 500 },
    { id: "salad", name: "Leaf salad", price: 400 },
    { id: "rice", name: "Saffron rice", price: 350 },
  ],
};

const sauces: OptionGroup = {
  id: "sauces",
  name: "Sauces",
  type: "multi",
  choices: [
    { id: "garlic", name: "Roast garlic aioli", price: 150 },
    { id: "chilli", name: "Smoked chilli", price: 150 },
    { id: "peppercorn", name: "Peppercorn", price: 200 },
    { id: "herb", name: "Green herb", price: 150 },
  ],
};

const addDrink: OptionGroup = {
  id: "drink",
  name: "Add a drink",
  type: "single",
  choices: [
    { id: "spritz", name: "Glasshouse Spritz", price: 700 },
    { id: "cooler", name: "Yuzu & Mint Cooler", price: 550 },
    { id: "water", name: "Still or sparkling water", price: 300 },
  ],
};

const cooking: OptionGroup = {
  id: "cooking",
  name: "Cooking",
  type: "single",
  required: true,
  choices: [
    { id: "medium-rare", name: "Medium rare", price: 0 },
    { id: "rare", name: "Rare", price: 0 },
    { id: "medium", name: "Medium", price: 0 },
    { id: "well", name: "Well done", price: 0 },
  ],
};

const portion: OptionGroup = {
  id: "size",
  name: "Size",
  type: "single",
  required: true,
  choices: [
    { id: "regular", name: "Regular", price: 0 },
    { id: "large", name: "Large", price: 500 },
  ],
};

const pizzaSize: OptionGroup = {
  id: "size",
  name: "Size",
  type: "single",
  required: true,
  choices: [
    { id: "10", name: "10 inch", price: 0 },
    { id: "12", name: "12 inch", price: 300 },
    { id: "14", name: "14 inch", price: 600 },
  ],
};

const pizzaToppings: OptionGroup = {
  id: "toppings",
  name: "Extra toppings",
  type: "multi",
  choices: [
    { id: "burrata", name: "Burrata", price: 350 },
    { id: "nduja", name: "Nduja", price: 250 },
    { id: "mushroom", name: "Wild mushrooms", price: 200 },
    { id: "olives", name: "Olives", price: 150 },
    { id: "rocket", name: "Rocket", price: 100 },
  ],
};

const burgerExtras: OptionGroup = {
  id: "extras",
  name: "Additional ingredients",
  type: "multi",
  choices: [
    { id: "patty", name: "Extra patty", price: 500 },
    { id: "cheese", name: "Aged cheddar", price: 150 },
    { id: "bacon", name: "Smoked bacon", price: 200 },
    { id: "avocado", name: "Avocado", price: 200 },
  ],
};

const pastaExtras: OptionGroup = {
  id: "extras",
  name: "Additional ingredients",
  type: "multi",
  choices: [
    { id: "burrata", name: "Burrata", price: 350 },
    { id: "prawns", name: "Grilled prawns", price: 600 },
    { id: "truffle", name: "Shaved truffle", price: 700 },
  ],
};

const dessertExtras: OptionGroup = {
  id: "extras",
  name: "Extras",
  type: "multi",
  choices: [
    { id: "gelato", name: "Vanilla gelato", price: 300 },
    { id: "berries", name: "Fresh berries", price: 250 },
  ],
};

const drinkSize: OptionGroup = {
  id: "size",
  name: "Size",
  type: "single",
  required: true,
  choices: [
    { id: "glass", name: "Glass", price: 0 },
    { id: "carafe", name: "Carafe to share", price: 900 },
  ],
};

export const menu: MenuItem[] = [
  {
    id: "burrata",
    name: "Heritage Tomato & Burrata",
    category: "starters",
    description: "Creamy burrata over ripe heritage tomatoes with basil oil and sea salt.",
    price: 1100,
    ingredients: ["Burrata", "Heritage tomatoes", "Basil oil", "Sourdough crumb"],
    allergens: ["Milk", "Gluten"],
    dietary: ["Vegetarian"],
    available: true,
    optionGroups: [addDrink],
  },
  {
    id: "arancini",
    name: "Truffle Arancini",
    category: "starters",
    description: "Crisp risotto spheres with black truffle, parmesan and roast garlic aioli.",
    price: 900,
    ingredients: ["Arborio rice", "Black truffle", "Parmesan", "Aioli"],
    allergens: ["Milk", "Gluten", "Egg"],
    dietary: ["Vegetarian"],
    available: true,
    optionGroups: [sauces, addDrink],
  },
  {
    id: "chicken-rice",
    name: "Charcoal Chicken & Saffron Rice",
    category: "mains",
    description: "Marinated chicken thigh grilled over charcoal, on fragrant saffron rice with lemon.",
    price: 1900,
    ingredients: ["Chicken thigh", "Saffron rice", "Yoghurt marinade", "Lemon", "Herbs"],
    allergens: ["Milk"],
    dietary: ["Halal", "Gluten-free"],
    available: true,
    featured: true,
    onTable: true,
    optionGroups: [portion, sides, sauces, addDrink],
  },
  {
    id: "short-rib",
    name: "Slow-Braised Short Rib",
    category: "mains",
    description: "Twelve-hour beef short rib with silk potato and a glossy red wine jus.",
    price: 2600,
    ingredients: ["Beef short rib", "Potato", "Butter", "Red wine jus"],
    allergens: ["Milk", "Sulphites", "Celery"],
    dietary: ["Gluten-free"],
    available: true,
    optionGroups: [sides, sauces, addDrink],
  },
  {
    id: "ribeye",
    name: "Dry-Aged Ribeye",
    category: "grill",
    description: "300g ribeye aged for 35 days, grilled and rested with roast garlic and watercress.",
    price: 3400,
    ingredients: ["Dry-aged ribeye", "Roast garlic", "Watercress", "Sea salt"],
    allergens: [],
    dietary: ["Gluten-free"],
    available: true,
    featured: true,
    optionGroups: [cooking, sides, sauces, addDrink],
  },
  {
    id: "lamb-cutlets",
    name: "Grilled Lamb Cutlets",
    category: "grill",
    description: "Three lamb cutlets with mint salsa verde and charred lemon.",
    price: 2800,
    ingredients: ["Lamb cutlets", "Mint", "Capers", "Lemon"],
    allergens: ["Fish"],
    dietary: ["Halal", "Gluten-free"],
    available: false,
    optionGroups: [cooking, sides, sauces, addDrink],
  },
  {
    id: "seafood-platter",
    name: "Chilled Seafood Platter",
    category: "seafood",
    description: "Prawns, oysters and crab claws on ice with lemon and shallot dressing.",
    price: 3200,
    ingredients: ["King prawns", "Oysters", "Crab claws", "Lemon", "Shallot dressing"],
    allergens: ["Crustaceans", "Molluscs", "Sulphites"],
    dietary: ["Gluten-free", "Dairy-free"],
    available: true,
    onTable: true,
    optionGroups: [portion, sauces, addDrink],
  },
  {
    id: "sea-bass",
    name: "Pan-Roasted Sea Bass",
    category: "seafood",
    description: "Crisp-skinned sea bass with braised fennel and a light butter sauce.",
    price: 2500,
    ingredients: ["Sea bass", "Fennel", "Butter", "White wine"],
    allergens: ["Fish", "Milk", "Sulphites"],
    dietary: ["Gluten-free"],
    available: true,
    optionGroups: [sides, addDrink],
  },
  {
    id: "margherita",
    name: "Buffalo Margherita",
    category: "pizza",
    description: "San Marzano tomato, buffalo mozzarella and basil on a 48-hour dough.",
    price: 1400,
    ingredients: ["48-hour dough", "San Marzano tomato", "Buffalo mozzarella", "Basil"],
    allergens: ["Gluten", "Milk"],
    dietary: ["Vegetarian"],
    available: true,
    featured: true,
    onTable: true,
    optionGroups: [pizzaSize, pizzaToppings, sauces, addDrink],
  },
  {
    id: "truffle-pizza",
    name: "Wild Mushroom & Truffle Pizza",
    category: "pizza",
    description: "White base with wild mushrooms, fior di latte, thyme and shaved truffle.",
    price: 1700,
    ingredients: ["48-hour dough", "Wild mushrooms", "Fior di latte", "Truffle", "Thyme"],
    allergens: ["Gluten", "Milk"],
    dietary: ["Vegetarian"],
    available: true,
    optionGroups: [pizzaSize, pizzaToppings, sauces, addDrink],
  },
  {
    id: "wagyu-burger",
    name: "Signature Wagyu Burger",
    category: "burgers",
    description: "Pressed wagyu patty, aged cheddar, lettuce, tomato and house sauce in brioche.",
    price: 1800,
    ingredients: ["Wagyu beef", "Brioche bun", "Aged cheddar", "Lettuce", "Tomato", "House sauce"],
    allergens: ["Gluten", "Milk", "Egg", "Mustard", "Sesame"],
    dietary: [],
    available: true,
    onTable: true,
    optionGroups: [burgerExtras, sides, sauces, addDrink],
  },
  {
    id: "chicken-burger",
    name: "Crispy Chicken Burger",
    category: "burgers",
    description: "Buttermilk fried chicken, crunchy slaw and pickles in toasted brioche.",
    price: 1500,
    ingredients: ["Chicken thigh", "Buttermilk", "Brioche bun", "Slaw", "Pickles"],
    allergens: ["Gluten", "Milk", "Egg", "Mustard"],
    dietary: ["Halal"],
    available: true,
    optionGroups: [burgerExtras, sides, sauces, addDrink],
  },
  {
    id: "tagliatelle",
    name: "Tagliatelle al Pomodoro",
    category: "pasta",
    description: "Fresh egg tagliatelle in slow-cooked tomato sauce with basil and parmesan.",
    price: 1500,
    ingredients: ["Egg tagliatelle", "Tomato", "Basil", "Parmesan", "Olive oil"],
    allergens: ["Gluten", "Egg", "Milk"],
    dietary: ["Vegetarian"],
    available: true,
    onTable: true,
    optionGroups: [portion, pastaExtras, addDrink],
  },
  {
    id: "lobster-linguine",
    name: "Lobster Linguine",
    category: "pasta",
    description: "Half native lobster tossed with linguine, cherry tomato, chilli and garlic.",
    price: 2700,
    ingredients: ["Lobster", "Linguine", "Cherry tomato", "Chilli", "Garlic"],
    allergens: ["Crustaceans", "Gluten", "Sulphites"],
    dietary: ["Dairy-free"],
    available: true,
    optionGroups: [pastaExtras, addDrink],
  },
  {
    id: "chocolate-dome",
    name: "Dark Chocolate Dome",
    category: "desserts",
    description: "Glossy 70% chocolate dome with a hazelnut centre, gold leaf and raspberries.",
    price: 1000,
    ingredients: ["Dark chocolate", "Hazelnut praline", "Cream", "Raspberries"],
    allergens: ["Milk", "Nuts", "Egg", "Soya"],
    dietary: ["Vegetarian"],
    available: true,
    onTable: true,
    optionGroups: [dessertExtras],
  },
  {
    id: "lemon-tart",
    name: "Lemon Meringue Tart",
    category: "desserts",
    description: "Sharp lemon curd in a crisp butter shell under torched meringue.",
    price: 900,
    ingredients: ["Lemon curd", "Butter pastry", "Italian meringue"],
    allergens: ["Gluten", "Milk", "Egg"],
    dietary: ["Vegetarian"],
    available: true,
    optionGroups: [dessertExtras],
  },
  {
    id: "spritz",
    name: "Glasshouse Spritz",
    category: "drinks",
    description: "Alcohol-free sparkling aperitif with lime, mint and a hint of cucumber.",
    price: 800,
    ingredients: ["Alcohol-free aperitif", "Soda", "Lime", "Mint", "Cucumber"],
    allergens: [],
    dietary: ["Vegan", "Gluten-free", "Alcohol-free"],
    available: true,
    onTable: true,
    optionGroups: [drinkSize],
  },
  {
    id: "yuzu-cooler",
    name: "Yuzu & Mint Cooler",
    category: "drinks",
    description: "Pressed yuzu, fresh mint and sparkling water over crushed ice.",
    price: 600,
    ingredients: ["Yuzu juice", "Mint", "Sparkling water", "Cane sugar"],
    allergens: [],
    dietary: ["Vegan", "Gluten-free", "Alcohol-free"],
    available: true,
    optionGroups: [drinkSize],
  },
];

export function findItem(id: string): MenuItem | undefined {
  return menu.find((item) => item.id === id);
}

export function categoryName(id: CategoryId): string {
  return categories.find((c) => c.id === id)?.name ?? id;
}

export const tableDishes: MenuItem[] = menu.filter((item) => item.onTable);
