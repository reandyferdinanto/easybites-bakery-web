export type Ingredient = {
  name: string;
  amount: number;
  unit: string;
};

export type Recipe = {
  id: string;
  name: string;
  ingredients: Ingredient[];
  steps: string;
  temperature: number | null;
};

export type RevisionedRecipe = Recipe & { rev: number };
