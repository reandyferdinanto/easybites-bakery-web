import { notFound } from 'next/navigation';

import { ItemPage } from '@/components/store/item-page';
import { JsonLd } from '@/components/store/json-ld';
import { articlePath } from '@/lib/content/paths';
import { getPublicSnapshot } from '@/lib/content/queries';
import { getSite, pageMetadata } from '@/lib/seo';

type Props = PageProps<'/tips-resep/[id]'>;

function getArticle(id: string) {
  const article = getPublicSnapshot().articles.find((item) => item.id === id) ?? notFound();
  const summary = article.answer || article.description.split('\n')[0] || article.description;
  return { article, summary };
}

// Only parse the public journal's plain-text format. Free-form admin posts
// keep their original text, with Article metadata instead of inferred steps.
function parseRecipe(text: string) {
  const parts = text.replace(/\r\n/g, '\n').split(/\n+Bahan:?\n+|\n+Cara membuat:?\n+/i);
  if (parts.length !== 3) return null;
  const [intro, ingredientsText, stepsText] = parts;
  const ingredients = ingredientsText.split(/\n+/);
  const steps = stepsText.split(/\n+/);
  if (!ingredients.every((line) => /^[•-]\s+\S/.test(line)) ||
      !steps.every((line) => /^\d+\.\s+\S/.test(line))) return null;

  return {
    intro,
    ingredients: ingredients.map((line) => line.replace(/^[•-]\s+/, '')),
    steps: steps.map((line) => line.replace(/^\d+\.\s+/, ''))
  };
}

export async function generateMetadata({ params }: Props) {
  const { article, summary } = getArticle((await params).id);
  return pageMetadata({
    path: articlePath(article.id),
    title: article.category === 'Resep' && !/^resep\b/i.test(article.name)
      ? `Resep ${article.name}` : article.name,
    description: summary, image: article.image, article: true
  });
}

export default async function ArticlePage({ params }: Props) {
  const { article, summary } = getArticle((await params).id);
  const { absoluteUrl } = await getSite();
  const url = absoluteUrl(articlePath(article.id));
  const recipe = article.category === 'Resep' ? parseRecipe(article.description) : null;
  return (
    <ItemPage item={article}>
      <JsonLd data={{
        name: article.name, url, inLanguage: 'id-ID', description: summary,
        image: absoluteUrl(article.image),
        ...(recipe ? {
          '@type': 'Recipe',
          recipeIngredient: recipe.ingredients,
          recipeInstructions: recipe.steps.map((text, i) => ({
            '@type': 'HowToStep', text, url: url + '#langkah-' + (i + 1)
          }))
        } : {
          '@type': 'Article', headline: article.name, articleSection: article.category
        })
      }} />
      {article.question && article.answer && (
        <div className="detail-qa">
          <p className="detail-question">{article.question}</p>
          <p className="detail-answer">{article.answer}</p>
        </div>
      )}
      {recipe ? (
        <>
          <p className="multiline">{recipe.intro}</p>
          <h2>Bahan</h2>
          <ul>{recipe.ingredients.map((line, i) => <li key={i}>{line}</li>)}</ul>
          <h2>Cara membuat</h2>
          <ol>{recipe.steps.map((line, i) => <li id={'langkah-' + (i + 1)} key={i}>{line}</li>)}</ol>
        </>
      ) : (
        <p className="multiline">{article.description}</p>
      )}
    </ItemPage>
  );
}
