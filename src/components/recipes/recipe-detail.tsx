'use client';

import { Icon } from '@/components/ui/icon';
import { useRecipeCalculator } from '@/hooks/use-recipe-calculator';
import { formatNumber } from '@/lib/numbers';
import type { RevisionedRecipe } from '@/lib/recipes/types';
import { RecipeCalculator } from './recipe-calculator';

type RecipeDetailProps = {
  recipe: RevisionedRecipe;
  onEdit: () => void;
  onDelete: () => void;
};

export function RecipeDetail({ recipe, onEdit, onDelete }: RecipeDetailProps) {
  const calc = useRecipeCalculator(recipe);
  const steps = recipe.steps
    .split(/\r?\n/)
    .map((step) => step.trim())
    .filter(Boolean);

  return (
    <div className="recipe-detail">
      <section className="widget recipe-overview" aria-labelledby="recipe-name">
        <div className="detail-head">
          <div className="detail-title">
            <h2 id="recipe-name">{recipe.name}</h2>
          </div>
          <div className="detail-actions">
            <button type="button" className="plain" onClick={onEdit}>
              <Icon name="pencil" />
              Edit
            </button>
            <button type="button" className="textbutton delete" onClick={onDelete}>
              <Icon name="trash" />
              Hapus
            </button>
          </div>
        </div>

        <dl className="recipe-stats">
          <div>
            <dt>Bahan</dt>
            <dd>{recipe.ingredients.length}</dd>
          </div>
          <div>
            <dt>Langkah</dt>
            <dd>{steps.length}</dd>
          </div>
          <div>
            <dt>Suhu</dt>
            <dd>
              {recipe.temperature === null ? (
                '—'
              ) : (
                <>
                  {formatNumber(recipe.temperature)}
                  <small>°C</small>
                </>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <RecipeCalculator calc={calc} />

      <section className="widget widget-ingredients" aria-labelledby="ingredients-heading">
        <header className="widget-head">
          <span className="widget-icon">
            <Icon name="bag" />
          </span>
          <h3 id="ingredients-heading" className="widget-title">
            Bahan
          </h3>
          <span className="widget-meta">{recipe.ingredients.length} bahan</span>
        </header>

        <table className="amounts">
          <thead>
            <tr>
              <th scope="col">Bahan</th>
              <th scope="col">1 resep</th>
              <th scope="col">Dibutuhkan</th>
            </tr>
          </thead>
          <tbody>
            {recipe.ingredients.map((item, index) => (
              <tr key={`${item.name}-${index}`}>
                <td>{item.name}</td>
                <td>
                  {formatNumber(item.amount)} {item.unit}
                </td>
                <td>
                  {calc.valid
                    ? `${formatNumber(calc.quantities[index])} ${item.unit}`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="widget widget-method" aria-labelledby="method-heading">
        <header className="widget-head">
          <span className="widget-icon">
            <Icon name="book" />
          </span>
          <h3 id="method-heading" className="widget-title">
            Cara membuat
          </h3>
          <span className="widget-meta">{steps.length} langkah</span>
        </header>

        {steps.length ? (
          <ol className="steps">
            {steps.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        ) : (
          <p className="steps-empty">Belum ada langkah.</p>
        )}
      </section>

      {recipe.subRecipes.length > 0 && (
        <section className="widget widget-subrecipes" aria-labelledby="subrecipes-heading">
          <header className="widget-head">
            <span className="widget-icon">
              <Icon name="cookie" />
            </span>
            <h3 id="subrecipes-heading" className="widget-title">
              Resep pelengkap
            </h3>
            <span className="widget-meta">{recipe.subRecipes.length} resep</span>
          </header>

          <div className="subrecipe-grid">
            {recipe.subRecipes.map((sub, subIndex) => {
              const headingId = `subrecipe-${subIndex}-heading`;
              const quantities = calc.subRecipeQuantities[subIndex] ?? [];
              return (
                <section
                  className="subrecipe"
                  key={`${sub.name}-${subIndex}`}
                  aria-labelledby={headingId}
                >
                  <header className="subrecipe-head">
                    <h4 id={headingId}>{sub.name}</h4>
                    <span className="subrecipe-count">{sub.ingredients.length} bahan</span>
                  </header>
                  <table className="amounts subrecipe-amounts">
                    <thead>
                      <tr>
                        <th scope="col">Bahan</th>
                        <th scope="col">1 resep</th>
                        <th scope="col">Dibutuhkan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sub.ingredients.map((item, index) => (
                        <tr key={`${item.name}-${index}`}>
                          <td>{item.name}</td>
                          <td>
                            {formatNumber(item.amount)} {item.unit}
                          </td>
                          <td>
                            {calc.valid
                              ? `${formatNumber(quantities[index])} ${item.unit}`
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
