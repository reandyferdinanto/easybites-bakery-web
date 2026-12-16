'use client';

import { useState } from 'react';

import { formatEditableNumber, formatNumber, parseDecimal } from '@/lib/numbers';
import type { Recipe } from '@/lib/recipes/types';

/**
 * Calculator state for one recipe. The detail view is keyed by recipe id, so
 * this state resets naturally when the owner selects another recipe.
 */
export function useRecipeCalculator(recipe: Recipe) {
  const [scale, setScale] = useState('1');

  const factor = parseDecimal(scale);
  const quantities = recipe.ingredients.map((item) => item.amount * factor);
  const valid =
    recipe.ingredients.length > 0 &&
    Number.isFinite(factor) &&
    factor > 0 &&
    quantities.every((value) => Number.isFinite(value) && value > 0);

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
    valid,
    message,
    applyPreset
  };
}

export type RecipeCalculatorState = ReturnType<typeof useRecipeCalculator>;
