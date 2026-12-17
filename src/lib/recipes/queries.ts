import 'server-only';

import { listEntries } from '../entries';
import type { RevisionedRecipe, SubRecipe } from './types';

type StoredRecipe = Omit<RevisionedRecipe, 'rev' | 'subRecipes'> & { subRecipes?: SubRecipe[] };

export function listRecipes(): RevisionedRecipe[] {
  return listEntries('recipes').map((row) => {
    const recipe = JSON.parse(row.payload) as StoredRecipe;
    return {
      ...recipe,
      subRecipes: Array.isArray(recipe.subRecipes) ? recipe.subRecipes : [],
      rev: row.rev
    };
  });
}
