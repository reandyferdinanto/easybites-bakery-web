import type { Ingredient, Recipe } from './types';

const ing = (name: string, amount: number, unit: string): Ingredient => ({
  name,
  amount,
  unit
});

/**
 * Resep bawaan yang disisipkan ke database baru dan saat migrasi skema v3.
 * ID tetap agar aman dijalankan berulang kali; entri dengan nama yang sama
 * tidak ditimpa sehingga suntingan pemilik tetap utuh.
 */
export const recipeSeeds: Recipe[] = [
  {
    id: '4251b68c-34f0-40c0-8941-bf9e22294843',
    name: 'Nastar',
    ingredients: [
      ing('Blue Band', 50, 'g'),
      ing('Wijsman', 37.5, 'g'),
      ing('Blue Triangle', 37.5, 'g'),
      ing('Gula Halus (ayak)', 20, 'g'),
      ing('Kuning Telur', 1, 'butir'),
      ing('Maizena', 13, 'g'),
      ing('Susu Bubuk', 10, 'g'),
      ing('Kunci Biru', 165, 'g')
    ],
    subRecipes: [
      {
        name: 'Olesan',
        ingredients: [
          ing('Kuning Telur', 3, 'butir'),
          ing('Minyak Goreng', 10, 'g'),
          ing('SKM', 5, 'g')
        ]
      },
      {
        name: 'Selai Nanas',
        ingredients: [ing('Nanas Palembang', 2, 'buah'), ing('Gula Pasir', 170, 'g')]
      }
    ],
    steps: [
      'Campur rata Blue Band, Wijsman, dan Blue Triangle hingga menyatu. Masukkan gula halus yang sudah diayak, lalu kocok sebentar. Tambahkan satu butir kuning telur, kemudian aduk kembali hingga merata.',
      'Di wadah terpisah, campur rata semua bahan kering yaitu Maizena, susu bubuk, dan tepung Kunci Biru. Masukkan campuran tepung tersebut ke dalam adonan mentega secara bertahap, aduk hingga menjadi adonan yang siap dibentuk.',
      'Timbang adonan seberat 6 gr, beri isian selai seberat 3 gr, lalu bulatkan. Sebagai panduan, satu resep ini dapat menghasilkan hampir dua toples ukuran 350 gr (dengan asumsi satu toples berisi 30 pcs).'
    ].join('\n'),
    temperature: 125
  },
  {
    id: '0f4ac14a-cc4e-45fa-bff8-24d8616806ae',
    name: 'Palm Cheese Titi Rusman',
    ingredients: [
      ing('Wijsman', 50, 'g'),
      ing('Blue Triangle', 50, 'g'),
      ing('Blue Band', 60, 'g'),
      ing('Gula Halus', 25, 'g'),
      ing('Kuning Telur', 1, 'butir'),
      ing('Parmesan Blender', 30, 'g'),
      ing('Cheddar Blender', 30, 'g'),
      ing('Kunci Biru', 250, 'g'),
      ing('Maizena', 20, 'g'),
      ing('Susu Bubuk', 27, 'g'),
      ing('Baking Powder', 0.25, 'sdt')
    ],
    subRecipes: [
      {
        name: 'Baluran',
        ingredients: [ing('Palm Sugar', 1, 'secukupnya')]
      }
    ],
    steps: [
      'Kocok rata Wijsman, Blue Triangle, dan Blue Band hingga menyatu. Masukkan gula halus, lalu aduk kembali hingga rata. Tambahkan kuning telur, aduk sebentar, kemudian masukkan keju parmesan dan keju cheddar yang sudah diblender. Aduk hingga semua keju tercampur rata dengan adonan mentega.',
      'Dalam wadah terpisah, campurkan tepung Kunci Biru, maizena, susu bubuk, dan baking powder. Masukkan campuran bahan kering ini ke dalam adonan secara bertahap, lalu aduk hingga menjadi adonan yang siap dibentuk.'
    ].join('\n'),
    temperature: 180
  },
  {
    id: '4276c4ef-737c-48b8-9935-1b52ecf7e417',
    name: 'Choco Cashew Titi Rusman',
    ingredients: [
      ing('Blue Triangle', 200, 'g'),
      ing('Blue Band', 200, 'g'),
      ing('Gula Halus', 180, 'g'),
      ing('Kuning Telur', 2, 'butir'),
      ing('DCC Collata Leleh', 150, 'g'),
      ing('Kunci Biru', 500, 'g'),
      ing('Coklat Bubuk', 30, 'g'),
      ing('Maizena', 30, 'g'),
      ing('Susu Bubuk', 50, 'g')
    ],
    subRecipes: [
      {
        name: 'Topping',
        ingredients: [ing('Kacang Mede Belah', 200, 'g'), ing('Putih Telur', 2, 'butir')]
      }
    ],
    steps: [
      'Kocok rata Blue Triangle dan Blue Band, lalu masukkan gula halus dan aduk hingga menyatu. Tambahkan kuning telur, aduk kembali, kemudian tuangkan DCC leleh dan aduk hingga benar-benar rata.',
      'Dalam wadah terpisah, campurkan Kunci Biru, coklat bubuk, maizena, dan susu bubuk hingga rata. Masukkan campuran bahan kering tersebut ke dalam adonan cokelat secara bertahap, lalu aduk hingga menjadi adonan yang siap dibentuk.'
    ].join('\n'),
    temperature: 150
  },
  {
    id: 'f8628b96-d82f-47c0-9664-69bc49bc0bfa',
    name: 'Sagu Keju Titi Rusman',
    ingredients: [
      ing('Wijsman', 50, 'g'),
      ing('Blue Triangle', 50, 'g'),
      ing('Blue Band', 25, 'g'),
      ing('Gula Halus', 90, 'g'),
      ing('Kuning Telur', 1, 'butir'),
      ing('Santan Kara', 65, 'g'),
      ing('Edam Blender', 75, 'g'),
      ing('Sagu Tani Super', 250, 'g')
    ],
    subRecipes: [
      {
        name: 'Taburan',
        ingredients: [ing('Keju Cheddar', 1, 'secukupnya')]
      }
    ],
    steps: [
      'Kocok rata Wijsman, Blue Triangle, dan Blue Band. Masukkan gula halus, lalu aduk hingga menyatu. Tambahkan kuning telur dan aduk kembali sampai rata. Tuangkan santan, aduk perlahan, kemudian masukkan keju edam blender dan aduk lagi. Terakhir, masukkan tepung sagu tani ke dalam adonan.',
      'Pastikan adonan tidak diaduk terlalu lama agar tidak mengeras dan tetap mudah saat ditekan menggunakan spuit. Sebagai panduan, satu toples biasanya cukup menggunakan setengah (0.5) dari takaran resep ini.'
    ].join('\n'),
    temperature: null
  },
  {
    id: '807089cc-caa9-496c-b35f-3ba82b9476d6',
    name: 'Putri Salju Ricke Ordinary Kitchen',
    ingredients: [
      ing('Wijsman', 62.5, 'g'),
      ing('Blue Triangle', 62.5, 'g'),
      ing('Blue Band', 125, 'g'),
      ing('Gula Halus', 50, 'g'),
      ing('Susu Bubuk', 30, 'g'),
      ing('Kacang Mete Blender', 200, 'g'),
      ing('Kunci Biru', 250, 'g')
    ],
    subRecipes: [
      {
        name: 'Taburan',
        ingredients: [ing('Gula Donat', 1, 'secukupnya'), ing('Gula Halus', 1, 'secukupnya')]
      }
    ],
    steps: [
      'Kocok rata Wijsman, Blue Triangle, dan Blue Band hingga menyatu. Masukkan gula halus, lalu aduk kembali sampai rata.',
      'Dalam wadah terpisah, campurkan susu bubuk, kacang mete yang sudah diblender, dan tepung Kunci Biru hingga tercampur rata. Masukkan campuran bahan kering tersebut ke dalam adonan mentega secara bertahap, lalu aduk hingga menjadi adonan yang dapat dibentuk. Sebagai panduan, satu toples ukuran 350 gr dapat diisi sebanyak 40 butir kue.'
    ].join('\n'),
    temperature: 150
  },
  {
    id: 'd06e3847-1b11-440a-8bc3-9df5783cc894',
    name: 'Kaastengels Titi Rusman',
    ingredients: [
      ing('Blue Triangle', 200, 'g'),
      ing('Blue Band', 200, 'g'),
      ing('Kuning Telur', 2, 'butir'),
      ing('Edam', 125, 'g'),
      ing('Parmesan', 100, 'g'),
      ing('Maizena', 100, 'g'),
      ing('Kunci Biru', 485, 'g')
    ],
    subRecipes: [
      {
        name: 'Olesan',
        ingredients: [ing('Kuning Telur', 2, 'butir')]
      },
      {
        name: 'Taburan',
        ingredients: [ing('Keju Parut', 100, 'g')]
      }
    ],
    steps: [
      'Pencampuran Mentega: Siapkan wadah, masukkan Blue Triangle dan Blue Band. Mix hingga tercampur rata.',
      'Penambahan Telur: Masukkan 2 butir kuning telur ke dalam adonan mentega tadi. Mix lagi hingga menyatu.',
      'Penambahan Keju: Masukkan Keju Edam dan Keju Parmesan. Mix sebentar hingga rata.',
      'Penyelesaian (Bahan Kering): Terakhir, masukkan Maizena dan Tepung Kunci Biru. Aduk atau mix hingga tercampur rata.',
      'Tips Penting: Pastikan jangan mengaduk berlebihan (overmix). Seperti catatan Anda, tekstur dough (adonan) yang bagus adalah berpasir, bukan yang terlalu kalis atau lembek.'
    ].join('\n'),
    temperature: 150
  }
];
