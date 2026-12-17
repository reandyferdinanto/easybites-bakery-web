'use client';

import { useState } from 'react';

import { formatEditableNumber, formatNumber, parseDecimal } from '@/lib/numbers';
import type { Ingredient, Recipe } from '@/lib/recipes/types';

/**
 * Calculator state for one recipe. The detail view is keyed by recipe id, so
 * this state resets naturally when the owner selects another recipe.
 */
export function useRecipeCalculator(recipe: Recipe) {
  const [scale, setScale] = useState('1');

  const factor = parseDecimal(scale);
  const scaleIngredients = (items: Ingredient[]) => items.map((item) => item.amount * factor);
  const quantities = scaleIngredients(recipe.ingredients);
  const subRecipeQuantities = recipe.subRecipes.map((sub) => scaleIngredients(sub.ingredients));
  const valid =
    recipe.ingredients.length > 0 &&
    Number.isFinite(factor) &&
    factor > 0 &&
    [quantities, ...subRecipeQuantities]
      .flat()
      .every((value) => Number.isFinite(value) && value > 0);

  const message = valid
    ? `Takaran untuk ${formatNumber(factor)}× resep.`
    : 'Masukkan pengali lebih dari nol, misalnya 0,5.';

  function applyPreset(value: number) {
    setScale(formatEditableNumber(value));
  }

  return {
    scale,
    setScale,
    factor,
    quantities,
    subRecipeQuantities,
    valid,
    message,
    applyPreset
  };
}

export type RecipeCalculatorState = ReturnType<typeof useRecipeCalculator>;
