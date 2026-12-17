export type Ingredient = {
  name: string;
  amount: number;
  unit: string;
};

export type SubRecipe = {
  name: string;
  ingredients: Ingredient[];
};

export type Recipe = {
  id: string;
  name: string;
  ingredients: Ingredient[];
  subRecipes: SubRecipe[];
  steps: string;
  temperature: number | null;
};

export type RevisionedRecipe = Recipe & { rev: number };
