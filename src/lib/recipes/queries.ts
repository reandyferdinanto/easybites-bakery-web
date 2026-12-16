import 'server-only';

import { listEntries } from '../entries';
import type { RevisionedRecipe } from './types';

export function listRecipes(): RevisionedRecipe[] {
  return listEntries('recipes').map((row) => ({
    ...(JSON.parse(row.payload) as RevisionedRecipe),
    rev: row.rev
  }));
}
