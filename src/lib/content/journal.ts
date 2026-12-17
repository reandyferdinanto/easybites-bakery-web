import type { Article } from './types';

// Keep recipes editable as plain text in the same dashboard as the tips.
// The first line doubles as the short preview on the homepage.
function recipe(
  id: string,
  name: string,
  photo: string,
  intro: string,
  ingredients: string[],
  steps: string[]
): Article {
  return {
    id, name, category: 'Resep', published: true,
    image: `/images/${photo}`,
    description: [
      intro,
      'Bahan\n' + ingredients.map((item) => `• ${item}`).join('\n'),
      'Cara membuat\n' + steps.map((step, i) => `${i + 1}. ${step}`).join('\n\n')
    ].join('\n\n')
  };
}

function tip(
  id: string,
  name: string,
  question: string,
  answer: string,
  description: string
): Article {
  return {
    id, name, category: 'Tips', published: true,
    image: `/images/${id}.webp`,
    question, answer, description
  };
}

// Entries are displayed newest first. Mix recipes into the rotation from the start.
export const articles: Article[] = [
  // https://www.bogasari.com/bbc/tips
  tip(
    'simpan-kue', 'Kue tetap renyah di stoples',
    'Kapan kue boleh masuk stoples?',
    'Tunggu sampai bagian bawah kue juga dingin. Uap yang terperangkap bikin kue melempem.',
    'Pakai stoples yang bersih, kering, dan kedap udara. Saat ada tamu, keluarkan kue secukupnya di piring kecil lalu tutup kembali stoplesnya.'
  ),
  // https://resepkoki.id/resep/resep-sagu-keju/
  recipe(
    'sagu-keju-pandan', 'Sagu keju wangi pandan', 'sagu-keju.jpg',
    'Sangrai sagu bersama daun pandan agar kuenya harum dan lumer di mulut.',
    [
      '200 g tepung sagu',
      '1 lembar daun pandan, potong pendek',
      '100 g margarin',
      '50 g gula halus',
      '1 kuning telur',
      '2 sdm santan kental',
      '75 g keju cheddar parut halus'
    ],
    [
      'Sangrai sagu dan pandan dengan api kecil sampai tepung terasa ringan saat diaduk. Angkat pandan, dinginkan tepung lalu ayak.',
      'Panaskan oven ke 150 °C. Aduk margarin dan gula hingga lembut. Masukkan kuning telur, santan, lalu keju.',
      'Campurkan sagu sedikit demi sedikit dengan spatula. Masukkan adonan ke kantong segitiga berujung spuit bintang.',
      'Semprotkan adonan melingkar di loyang beralas kertas panggang. Panggang 30–35 menit sampai pinggirnya mulai keemasan. Biarkan dingin di loyang.'
    ]
  ),
  // https://resepkoki.id/tips-aman-mengirim-kue-kering-tidak-remuk/
  tip(
    'kirim-kue', 'Mengemas kue untuk hantaran Lebaran',
    'Bagaimana mengirim kue agar tidak remuk?',
    'Susun kue rapat tanpa menekannya. Isi celah di stoples dengan lipatan kertas roti.',
    'Untuk kiriman lewat kurir, bungkus stoples dengan plastik gelembung. Ganjal ruang kosong di dalam kardus agar stoples tidak bergeser.'
  ),
  // https://resepkoki.id/cara-mudah-melelehkan-coklat-dengan-benar/
  tip(
    'tim-cokelat', 'Melelehkan cokelat tanpa gumpalan',
    'Kenapa cokelat leleh menggumpal?',
    'Sedikit air saja bisa membuat cokelat menggumpal. Keringkan mangkuk dan spatula sebelum dipakai.',
    'Cincang cokelat agar cepat meleleh. Tim dalam mangkuk yang menutup rapat mulut panci supaya uap air tidak masuk. Aduk perlahan sampai licin.'
  ),
  // https://www.fimela.com/food/read/4540008/resep-kue-kering-coklat-mede
  recipe(
    'kukis-cokelat-mete', 'Kukis cokelat mete', 'choco-cashew.jpg',
    'Cukup pipihkan bulatan adonan dan tekan satu mete di tengahnya. Tak perlu cetakan.',
    [
      '75 g cokelat masak pekat, cincang',
      '100 g mentega dan 100 g margarin',
      '90 g gula halus',
      '1 kuning telur',
      '250 g terigu protein rendah',
      '2 sdm maizena dan 2 sdm susu bubuk',
      '1 sdm cokelat bubuk',
      'Kacang mete panggang, 1 butir per kukis'
    ],
    [
      'Tim cokelat cincang sampai leleh, lalu sisihkan hingga hangat. Panaskan oven ke 150 °C.',
      'Kocok sebentar mentega, margarin, dan gula. Campurkan kuning telur lalu cokelat leleh.',
      'Ayak terigu, maizena, susu bubuk, dan cokelat bubuk ke dalam adonan. Aduk dengan spatula sampai rata.',
      'Bulatkan tiap 1 sdm adonan. Tata berjarak di loyang beralas kertas panggang, pipihkan hingga setebal ½ cm lalu tekan mete di tengahnya.',
      'Panggang sekitar 30 menit sampai tepi kukis kokoh. Dinginkan sebelum diangkat.'
    ]
  ),
  // https://resepkoki.id/6-tips-untuk-kue-sagu-keju-yang-renyah-lembut-dan-lumer-di-mulut/
  tip(
    'angkat-sagu', 'Memindahkan sagu keju agar tetap utuh',
    'Kenapa sagu keju patah saat diangkat?',
    'Sagu keju masih rapuh saat panas. Biarkan dingin di loyang sampai bentuknya kokoh.',
    'Selipkan spatula tipis dari samping hingga seluruh dasar kue tertopang. Angkat perlahan agar ujung kelopak kuenya tetap utuh.'
  ),
  // https://resepkoki.id/6-tips-membuat-kastengel-lebih-renyah-beraroma-keju/
  tip(
    'aduk-kaastangel', 'Kaastangel renyah tanpa diuleni',
    'Kenapa kaastangel jadi keras?',
    'Setelah tepung masuk, aduk dengan spatula hanya sampai adonan menyatu.',
    'Kalau adonan terlalu lembek untuk digilas, tutup dan simpan di kulkas sekitar 30 menit. Coba gilas lagi sebelum menambah tepung.'
  ),
  // https://resepkoki.id/resep/resep-kue-kering-nastar/
  recipe(
    'nastar-selai-nanas', 'Nastar isi selai nanas', 'nastar.jpg',
    'Pakai selai nanas khusus nastar yang sudah siap dibulatkan untuk menghemat waktu.',
    [
      '125 g mentega lunak',
      '50 g gula halus',
      '3 kuning telur (2 untuk adonan, 1 untuk olesan)',
      '150 g terigu protein rendah',
      '25 g maizena dan 10 g susu bubuk',
      '150 g selai nanas padat',
      '1 sdt susu cair'
    ],
    [
      'Bagi selai menjadi 30 bulatan kecil. Panaskan oven ke 150 °C dan alasi loyang dengan kertas panggang.',
      'Kocok mentega dan gula sebentar. Masukkan 2 kuning telur satu per satu. Ayak terigu, maizena, dan susu bubuk ke dalam mangkuk, lalu aduk hingga menyatu.',
      'Bagi adonan menjadi 30 bagian. Pipihkan tiap bagian, bungkus satu bulatan selai, lalu rapatkan dan bulatkan kembali.',
      'Tata di loyang. Aduk sisa kuning telur dengan susu cair lalu oles tipis pada nastar. Panggang sekitar 25–30 menit sampai permukaannya keemasan dan dasarnya matang. Dinginkan.'
    ]
  ),
  // https://resepkoki.id/resep/resep-kue-talam-tepung-beras-pandan/
  tip(
    'tutup-kukusan', 'Mencegah tetesan air pada kue kukus',
    'Kenapa permukaan prol roti basah?',
    'Air dari tutup kukusan bisa menetes ke kue. Bungkus tutupnya dengan serbet bersih.',
    'Ikat ujung serbet di atas gagang tutup agar kain tidak menjuntai ke arah api. Saat membuka kukusan, miringkan tutup menjauhi kue dan tubuh.'
  ),
  // https://blog.cookpad.com/id/7-penyebab-cookies-melebar-dan-cara-mengatasinya/
  tip(
    'loyang-dingin', 'Loyang dingin untuk kukis berikutnya',
    'Kenapa kukis di loyang kedua melebar?',
    'Loyang yang masih panas membuat mentega cepat meleleh sebelum kukis masuk oven.',
    'Kalau hanya punya satu loyang, tunggu hingga suhunya kembali normal sebelum menata adonan berikutnya. Simpan sisa adonan kukis di kulkas selama menunggu.'
  ),
  // https://cookpad.com/id/resep/16080623 (Prisca Arum Wibawani)
  recipe(
    'prol-roti-kukus', 'Prol roti tawar kukus', 'prol-roti-kukus.webp',
    'Empat lembar roti tawar bisa jadi kue lembut bertabur kismis tanpa oven atau mikser.',
    [
      '4 lembar roti tawar',
      '250 ml susu cair tawar',
      '1 butir telur',
      '3 sdm kental manis',
      '2 sdm margarin, lelehkan lalu dinginkan',
      '2 sdm kismis'
    ],
    [
      'Panaskan kukusan sampai beruap. Sobek roti kecil-kecil dan bagi rata ke dalam 4 mangkuk tahan panas berukuran 150 ml.',
      'Kocok telur dengan garpu. Aduk bersama susu, kental manis, dan margarin cair.',
      'Tuang merata ke atas roti. Tekan perlahan agar semua potongan menyerap susu, lalu taburi kismis.',
      'Kukus dengan api sedang selama 15–20 menit sampai bagian tengahnya memadat dan tidak ada cairan telur tersisa. Sajikan hangat.'
    ]
  ),
  // https://food.detik.com/ramadan/resep/d-8392638/resep-selai-nanas-untuk-nastar-yang-kesat-dan-warnanya-cantik
  tip(
    'selai-nastar', 'Selai nanas yang mudah dibulatkan',
    'Kapan gula masuk ke selai nastar?',
    'Tunggu air nanas parut menyusut, lalu masukkan gula dan kecilkan api.',
    'Aduk sampai selai mengental. Dinginkan sesendok kecil untuk menguji teksturnya. Jika bisa dibulatkan dan tetap lembut, selai siap dijadikan isian.'
  ),
  // https://resepkoki.id/6-tips-untuk-kue-sagu-keju-yang-renyah-lembut-dan-lumer-di-mulut/
  tip(
    'sangrai-sagu', 'Menyangrai sagu dengan daun pandan',
    'Kapan sagu selesai disangrai?',
    'Aduk sagu dan daun pandan di atas api kecil. Saat tepung terasa ringan diaduk, matikan api.',
    'Buang daun pandan, lalu dinginkan tepung sebelum diayak. Tepung yang masih panas bisa melelehkan margarin saat dicampur.'
  ),
  // https://food.detik.com/resep-pembaca/d-5021936/resep-pembaca-kastengel-tanpa-mikser-tanpa-oven
  recipe(
    'kastengel-cheddar', 'Kastengel cheddar empat bahan', 'kaastangel.jpg',
    'Aduk dengan garpu, lalu gilas dan potong. Sisihkan sedikit keju untuk taburan.',
    [
      '150 g terigu protein rendah',
      '110 g margarin',
      '1 kuning telur',
      '60 g keju cheddar parut (50 g untuk adonan, 10 g untuk taburan)'
    ],
    [
      'Panaskan oven ke 120 °C. Kocok lepas kuning telur dan sisihkan 1 sdt untuk olesan.',
      'Aduk margarin, 50 g keju, dan sisa kuning telur dengan garpu. Masukkan terigu bertahap, aduk sampai bisa dipadatkan.',
      'Gilas adonan setebal ½ cm. Olesi dengan kuning telur yang disisihkan, taburi sisa keju, lalu potong menjadi batang kecil.',
      'Tata di loyang beralas kertas panggang. Panggang selama 20 menit, lalu periksa. Jika masih pucat dan basah, lanjutkan beberapa menit sampai kering dan keemasan. Dinginkan.'
    ]
  ),
  // https://food.detik.com/kue/d-7806176/resep-nastar-bulat-anti-retak-lumer-dan-lembut
  tip(
    'bungkus-nastar', 'Membungkus selai nanas dengan rapi',
    'Bagaimana agar isian nastar tidak bocor?',
    'Bulatkan selai lebih dulu. Letakkan di tengah kulit nastar, lalu rapatkan semua sisinya.',
    'Periksa bagian sambungan sebelum nastar masuk oven. Kalau selainya masih terlihat, tutup celah dengan sedikit adonan dan bulatkan lagi.'
  )
];
