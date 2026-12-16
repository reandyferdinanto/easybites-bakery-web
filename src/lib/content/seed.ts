import type { Article, HomeContent, Product } from './types';

export const home: HomeContent = {
  title: 'Isi toples untuk\nkumpul keluarga.',
  description:
    'Pilih nastar isi nanas dan kaastangel gurih untuk menemani obrolan di meja keluarga.',
  image: '/images/hero.jpg',
  breadTitle: 'Teman ngopi\nsore.',
  breadDescription:
    'Padukan kopi soremu dengan salt bread yang gurih atau sepotong roti manis.',
  breadImage: '/images/salt-bread.jpg',
  instagram: 'easybites.baking'
};

const productSeeds: Array<{
  id: string;
  name: string;
  category: Product['category'];
  description: string;
}> = [
  {
    id: 'nastar',
    name: 'Nastar',
    category: 'Kue kering',
    description: 'Kue mungil berisi selai nanas dengan permukaan keemasan.'
  },
  {
    id: 'kaastangel',
    name: 'Kaastangel',
    category: 'Kue kering',
    description: 'Kue keju berbentuk batang dengan taburan keju parut.'
  },
  {
    id: 'choco-cashew',
    name: 'Choco Cashew',
    category: 'Kue kering',
    description: 'Kue cokelat renyah dengan kacang mete di atasnya.'
  },
  {
    id: 'sagu-keju',
    name: 'Sagu Keju',
    category: 'Kue kering',
    description: 'Kue sagu bertekstur ringan dengan sentuhan keju.'
  },
  {
    id: 'roti-tawar',
    name: 'Roti Tawar',
    category: 'Roti',
    description: 'Roti lembut untuk dipanggang atau dipadukan dengan selai favorit.'
  },
  {
    id: 'roti-manis',
    name: 'Roti Manis',
    category: 'Roti',
    description: 'Roti manis yang pas untuk teman teh atau kopi.'
  },
  {
    id: 'salt-bread',
    name: 'Salt Bread',
    category: 'Roti',
    description: 'Roti gulung gurih dengan taburan garam di permukaannya.'
  }
];

export const products: Product[] = productSeeds.map((seed) => ({
  ...seed,
  image: `/images/${seed.id}.jpg`,
  price: null,
  unit: '',
  published: true
}));

export const articles: Article[] = [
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
