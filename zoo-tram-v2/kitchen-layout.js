// One stable source per recipe. Scene, hit targets and drag use the same order.
export const INGREDIENTS = [
  { food: "steak", id: "raw-steak", symbol: "raw" },
  { food: "chicken", id: "chicken-source", symbol: "raw-chicken" },
  { food: "fish", id: "fish-source", symbol: "raw-fish" },
  { food: "corn", id: "corn-source", symbol: "raw-corn" },
  { food: "smoothie", id: "fruit-source", symbol: "fruit" },
  { food: "leaves", id: "leaves", symbol: "leaves" },
  { food: "carrot", id: "carrot-source", symbol: "raw-carrot" },
  { food: "vegetables", id: "vegetables-source", symbol: "vegetables" },
  { food: "salad", id: "salad-source", symbol: "salad" },
  { food: "hay", id: "hay", symbol: "hay" },
];
export const ingredientById = (id) =>
  INGREDIENTS.find((item) => item.id === id);
// Only dishes an owned animal can eat today appear on the counter.
export const unlockedIngredients = (state) =>
  INGREDIENTS.filter((item) =>
    // 2.10.3 · fruit lives on the shelf under the counter now, not in this row
    item.food !== "smoothie" && state.availableFoods
      ? state.availableFoods.includes(item.food)
      : false,
  );
