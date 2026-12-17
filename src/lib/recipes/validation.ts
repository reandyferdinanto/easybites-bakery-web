import 'server-only';

import { fail } from '../http';
import type { Ingredient, Recipe, SubRecipe } from './types';

const MAX_SUB_RECIPES = 20;

function textField(value: unknown, max: number, message: string): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    fail(400, message);
  }
  return value.trim();
}

function parseIngredients(raw: unknown, scope: string): Ingredient[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 100) {
    fail(400, scope ? `Masukkan 1 sampai 100 bahan ${scope}.` : 'Masukkan 1 sampai 100 bahan.');
  }

  return raw.map((item, index) => {
    const row = scope
      ? ` pada bahan ke-${index + 1} ${scope}.`
      : ` pada bahan ke-${index + 1}.`;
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
}

function parseSubRecipes(raw: unknown): SubRecipe[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > MAX_SUB_RECIPES) {
    fail(400, `Maksimal ${MAX_SUB_RECIPES} resep pelengkap.`);
  }

  return raw.map((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      fail(400, `Periksa resep pelengkap ke-${index + 1}.`);
    }
    const record = item as Record<string, unknown>;
    const name = textField(
      record.name,
      100,
      `Isi nama resep pelengkap ke-${index + 1}, maksimal 100 karakter.`
    );
    return {
      name,
      ingredients: parseIngredients(record.ingredients, `dari resep pelengkap "${name}"`)
    };
  });
}

export function parseRecipe(raw: Record<string, unknown>, id: string): Recipe {
  const name = textField(raw.name, 120, 'Isi nama resep, maksimal 120 karakter.');
  const steps = textField(raw.steps, 12_000, 'Isi langkah pembuatan, maksimal 12.000 karakter.');
  const ingredients = parseIngredients(raw.ingredients, '');
  const subRecipes = parseSubRecipes(raw.subRecipes);

  if (raw.temperature !== null && (!Number.isFinite(raw.temperature) || (raw.temperature as number) <= 0)) {
    fail(400, 'Suhu panggang harus lebih dari nol °C atau dikosongkan.');
  }

  return {
    id,
    name,
    ingredients,
    subRecipes,
    steps,
    temperature: raw.temperature as number | null
  };
}
