import type { HomeContent, OrderSettings, Product } from './types';
import { defaultPhoneCarousel } from './phone-carousel';

export { articles } from './journal';

export const home: HomeContent = {
  phoneCarousel: defaultPhoneCarousel,
  title: 'Nastar isi\nselai nanas.',
  description:
    'Selai nanas Palembang yang asam manis berpadu dengan kulit nastar yang lembut dan harum.',
  image: '/images/hero.jpg',
  breadTitle: 'Salt bread\nuntuk ngopi.',
  breadDescription:
    'Nikmati roti gulung hangat dengan dasar renyah, aroma mentega, dan taburan garam kasar.',
  breadImage: '/images/salt-bread.jpg',
  instagram: 'easybites.baking'
};

/**
 * The shop starts with ordering closed: the catalogue and recipes stay live,
 * and the owner opens a named batch from the admin when the kitchen is ready.
 */
export const order: OrderSettings = {
  status: 'closed',
  batchName: '',
  opensAt: '',
  closesAt: '',
  slots: null,
  note: ''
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
    description: 'Nastar berkulit lembut dengan isian selai nanas Palembang. Rasa asam manisnya berpadu dengan aroma mentega.'
  },
  {
    id: 'kaastangel',
    name: 'Kaastangel',
    category: 'Kue kering',
    description: 'Batang keju gurih dengan taburan keju parut yang dipanggang hingga garing keemasan.'
  },
  {
    id: 'choco-cashew',
    name: 'Choco Cashew',
    category: 'Kue kering',
    description: 'Kukis cokelat pekat dengan potongan mete di tengahnya. Kacang yang renyah memberi rasa gurih di setiap gigitan.'
  },
  {
    id: 'sagu-keju',
    name: 'Sagu Keju',
    category: 'Kue kering',
    description: 'Renyah di tepi, lalu lumer di mulut. Kue sagu berbentuk bunga ini memadukan gurihnya santan dan keju parut.'
  },
  {
    id: 'roti-tawar',
    name: 'Roti Tawar',
    category: 'Roti',
    description: 'Roti tawar lembut dengan serat halus dan kulit keemasan. Iris tebal untuk roti bakar atau tipis untuk roti lapis.'
  },
  {
    id: 'roti-manis',
    name: 'Roti Manis',
    category: 'Roti',
    description: 'Roti bulat empuk dengan rasa manis ringan. Ada yang polos dan ada yang bertabur meses cokelat.'
  },
  {
    id: 'salt-bread',
    name: 'Salt Bread',
    category: 'Roti',
    description: 'Roti gulung beraroma mentega dengan taburan garam kasar. Saat hangat, bagian bawahnya renyah dan tengahnya lembut.'
  }
];

export const products: Product[] = productSeeds.map((seed) => ({
  ...seed,
  image: `/images/${seed.id}.jpg`,
  price: null,
  unit: '',
  published: true
}));
