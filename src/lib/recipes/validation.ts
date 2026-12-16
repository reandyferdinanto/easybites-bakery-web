import 'server-only';

import { fail } from '../http';
import type { Ingredient, Recipe } from './types';

function textField(value: unknown, max: number, message: string): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    fail(400, message);
  }
  return value.trim();
}

export function parseRecipe(raw: Record<string, unknown>, id: string): Recipe {
  const name = textField(raw.name, 120, 'Isi nama resep, maksimal 120 karakter.');
  const steps = textField(raw.steps, 12_000, 'Isi langkah pembuatan, maksimal 12.000 karakter.');

  if (!Array.isArray(raw.ingredients) || raw.ingredients.length === 0 || raw.ingredients.length > 100) {
    fail(400, 'Masukkan 1 sampai 100 bahan.');
  }

  const ingredients: Ingredient[] = raw.ingredients.map((item, index) => {
    const row = ` pada bahan ke-${index + 1}.`;
    if (
      typeof item !== 'object' ||
      item === null ||
      !Number.isFinite((item as Ingredient).amount) ||
      (item as Ingredient).amount <= 0
    ) {
      fail(400, `Periksa jumlah${row}`);
    }
    const ingredient = item as Record<string, unknown>;
    return {
      name: textField(ingredient.name, 100, `Periksa nama${row}`),
      amount: (item as Ingredient).amount,
      unit: textField(ingredient.unit, 30, `Periksa satuan${row}`)
    };
  });

  if (raw.temperature !== null && (!Number.isFinite(raw.temperature) || (raw.temperature as number) <= 0)) {
    fail(400, 'Suhu panggang harus lebih dari nol °C atau dikosongkan.');
  }

  return {
    id,
    name,
    ingredients,
    steps,
    temperature: raw.temperature as number | null
  };
}
