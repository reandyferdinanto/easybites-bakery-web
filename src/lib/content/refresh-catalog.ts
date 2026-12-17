import type { DatabaseSync } from 'node:sqlite';
import { articles, home, products } from './seed';
import type { Article, Product } from './types';

// Only replace the original copy. An edited price or publication status can
// coexist with a default description, so compare fields instead of just rev.
const oldHome = {
  'title': 'Isi toples untuk\nkumpul keluarga.',
  'description': 'Pilih nastar isi nanas dan kaastangel gurih untuk menemani obrolan di meja keluarga.',
  'breadTitle': 'Teman ngopi\nsore.',
  'breadDescription': 'Padukan kopi soremu dengan salt bread yang gurih atau sepotong roti manis.'
};
const oldDescriptions: Record<string, string> = {
  'nastar': 'Kue mungil berisi selai nanas dengan permukaan keemasan.',
  'kaastangel': 'Kue keju berbentuk batang dengan taburan keju parut.',
  'choco-cashew': 'Kue cokelat renyah dengan kacang mete di atasnya.',
  'sagu-keju': 'Kue sagu bertekstur ringan dengan sentuhan keju.',
  'roti-tawar': 'Roti lembut untuk dipanggang atau dipadukan dengan selai favorit.',
  'roti-manis': 'Roti manis yang pas untuk teman teh atau kopi.',
  'salt-bread': 'Roti gulung gurih dengan taburan garam di permukaannya.'
};

const [oldTip, oldRecipe]: Article[] = [
  {
    id: 'simpan-kue',
    question: 'Kapan kue boleh masuk stoples?',
    answer:
      'Tunggu sampai kue benar-benar dingin agar uapnya tidak terperangkap di dalam stoples.',
    name: 'Menjaga kue kering tetap renyah',
    category: 'Tips',
    image: '/images/kaastangel.jpg',
    description:
      'Dinginkan kue hingga mencapai suhu ruang sebelum memasukkannya ke wadah. Uap yang terperangkap dapat membuat kue melempem.\n\nGunakan stoples bersih, kering, dan bertutup rapat. Pisahkan kue yang renyah dari kue yang lebih lembut agar teksturnya terjaga.\n\nAmbil secukupnya untuk disajikan, lalu tutup kembali stoplesnya.',
    published: true
  },
  {
    id: 'roti-panggang',
    name: 'Roti panggang gula kayu manis',
    category: 'Resep',
    image: '/images/roti-tawar.jpg',
    description:
      'Untuk dua potong roti, siapkan 2 lembar roti tawar, 1 sdm mentega lunak, 2 sdt gula, dan sejumput kayu manis.\n\nCampur gula dan kayu manis. Olesi satu sisi setiap lembar roti dengan mentega, lalu taburi campuran gula.\n\nPanggang di wajan dengan sisi mentega menghadap ke atas. Tutup wajan dan gunakan api kecil sampai bagian bawah roti keemasan. Sajikan hangat.',
    published: true
  }
];

export function refreshCatalogContent(db: DatabaseSync) {
  const read = db.prepare('SELECT payload FROM entry WHERE kind = ? AND id = ?');
  const update = db.prepare('UPDATE entry SET payload = ?, rev = rev + 1 WHERE kind = ? AND id = ?');

  const homeRow = read.get('home', 'home');
  if (homeRow) {
    const settings = JSON.parse(String(homeRow.payload));
    let changed = false;
    for (const key of Object.keys(oldHome) as (keyof typeof oldHome)[]) {
      if (settings[key] === oldHome[key]) {
        settings[key] = home[key];
        changed = true;
      }
    }
    if (changed) update.run(JSON.stringify(settings), 'home', 'home');
  }

  for (const seed of products) {
    const row = read.get('products', seed.id);
    if (!row) continue;
    const product = JSON.parse(String(row.payload)) as Product;
    if (product.name === seed.name && product.description === oldDescriptions[seed.id]) {
      product.description = seed.description;
      update.run(JSON.stringify(product), 'products', product.id);
    }
  }

  // Replace the untouched toast example with a cake using the same bread.
  const replacement = articles.find((item) => item.id === 'prol-roti-kukus');
  const original = read.get('articles', oldRecipe.id);
  if (original && replacement && !read.get('articles', replacement.id)) {
    const recipe = JSON.parse(String(original.payload)) as Article;
    if (Object.entries(oldRecipe).every(([key, value]) => recipe[key as keyof Article] === value)
        && !recipe.question && !recipe.answer) {
      db.prepare(
        "UPDATE entry SET id = ?, payload = ?, rev = rev + 1 WHERE kind = 'articles' AND id = ? AND rev = 1"
      ).run(replacement.id, JSON.stringify(replacement), oldRecipe.id);
    }
  }

  const insert = db.prepare(
    "INSERT INTO entry(kind, id, payload) VALUES('articles', ?, ?) ON CONFLICT(kind, id) DO NOTHING"
  );
  for (const article of articles) {
    if (article.id === oldTip.id) {
      const row = read.get('articles', oldTip.id);
      if (!row) continue;
      const tip = JSON.parse(String(row.payload)) as Article;
      if (
        tip.category === oldTip.category && tip.name === oldTip.name &&
        tip.description === oldTip.description &&
        ((!Object.hasOwn(tip, 'question') && !Object.hasOwn(tip, 'answer')) ||
          (tip.question === oldTip.question && tip.answer === oldTip.answer))
      ) {
        const image = tip.image === oldTip.image ? article.image : tip.image;
        update.run(JSON.stringify({ ...article, image, published: tip.published }), 'articles', tip.id);
      }
    } else {
      insert.run(article.id, JSON.stringify(article));
    }
  }
}
