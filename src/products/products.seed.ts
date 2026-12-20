import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  DEFAULT_PRODUCT_STOCK,
  type Product,
  type SkuStock,
} from './entities/product.entity.js';

/** Data awal 19 varian, isinya sama persis dengan INITIAL_CATALOG di frontend. */
export type SeedProduct = Omit<Product, 'createdAt' | 'updatedAt'>;

const createSeedItem = (
  item: Pick<
    Product,
    | 'id'
    | 'name'
    | 'shortTitle'
    | 'motifSubtitle'
    | 'group'
    | 'groupSubtitle'
    | 'materialMeta'
    | 'price'
    | 'isRecommended'
    | 'description'
    | 'image'
    | 'modelImage'
  >,
): SeedProduct => ({
  ...item,
  stock: DEFAULT_PRODUCT_STOCK,
  costPrice: null,
  status: 'PUBLISHED',
  skuStock: { S: 0, M: 0, L: 0, XL: 0, XXL: 0 } satisfies SkuStock,
  unallocated: DEFAULT_PRODUCT_STOCK,
  lowStockThreshold: DEFAULT_LOW_STOCK_THRESHOLD,
});

export const INITIAL_PRODUCTS_SEED: SeedProduct[] = [
  // Kelompok 1: Blus Batik Doby Ritsleting Belakang (7 Varian)
  createSeedItem({
    id: 'blus-parang-sogan',
    name: 'Blus Batik Doby Parang Sogan: Cokelat Klasik',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Cokelat Klasik · Parang Sogan',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 275000,
    isRecommended: false,
    description:
      'Blus batik berbahan katun doby bertekstur timbul dengan motif Parang Sogan klasik, potongan rapi, dan ritsleting belakang yang nyaman dikenakan seharian.',
    image: '/images/blus/blus-parang-sogan.webp',
    modelImage: '/images/blus/blus-parang-sogan-model.webp',
  }),
  createSeedItem({
    id: 'blus-sekar-jagad',
    name: 'Blus Batik Doby Sekar Jagad: Terakota',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Terakota · Bunga & geometris',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 285000,
    isRecommended: false,
    description:
      'Blus batik berbahan katun doby bertekstur timbul nuansa terakota hangat dengan potongan rapi dan ritsleting belakang.',
    image: '/images/blus/blus-sekar-jagad.webp',
    modelImage: '/images/blus/blus-sekar-jagad-model.webp',
  }),
  createSeedItem({
    id: 'blus-truntum-hitam',
    name: 'Blus Batik Doby Truntum: Hitam Emas',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Hitam Emas · Truntum klasik',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 295000,
    isRecommended: false,
    description:
      'Blus batik katun doby bertekstur timbul dengan perpaduan warna hitam elegan dan aksen keemasan serta ritsleting belakang.',
    image: '/images/blus/blus-truntum-hitam.webp',
    modelImage: '/images/blus/blus-truntum-hitam-model.webp',
  }),
  createSeedItem({
    id: 'blus-kawung-marun',
    name: 'Blus Batik Doby Kawung: Marun',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Marun · Kawung & sulur',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 275000,
    isRecommended: false,
    description:
      'Blus batik berbahan katun doby bertekstur timbul berwarna marun anggun dengan detail motif kawung dan ritsleting belakang.',
    image: '/images/blus/blus-kawung-marun.webp',
    modelImage: '/images/blus/blus-kawung-marun-model.webp',
  }),
  createSeedItem({
    id: 'blus-mega-mendung',
    name: 'Blus Batik Doby Mega Mendung: Biru Indigo',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Biru Indigo · Mega Mendung',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 310000,
    isRecommended: false,
    description:
      'Blus batik katun doby bertekstur timbul motif Mega Mendung biru indigo dengan potongan rapi dan ritsleting belakang.',
    image: '/images/blus/blus-mega-mendung.webp',
    modelImage: '/images/blus/blus-mega-mendung-model.webp',
  }),
  createSeedItem({
    id: 'blus-sidomukti-olive',
    name: 'Blus Batik Doby Sidomukti: Hijau Olive',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Hijau Olive · Sidomukti',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 290000,
    isRecommended: false,
    description:
      'Blus batik katun doby bertekstur timbul nuansa hijau olive lembut dengan potongan rapi dan ritsleting belakang.',
    image: '/images/blus/blus-sidomukti-olive.webp',
    modelImage: '/images/blus/blus-sidomukti-olive-model.webp',
  }),
  createSeedItem({
    id: 'blus-lereng-krem',
    name: 'Blus Batik Doby Lereng: Krem Gading',
    shortTitle: 'Blus Batik Doby Ritsleting Belakang',
    motifSubtitle: 'Krem Gading · Bunga hitam-cokelat',
    group: 'Blus Batik Doby Ritsleting Belakang',
    groupSubtitle: '7 pilihan warna dan motif',
    materialMeta: 'Batik doby · Wanita',
    price: 265000,
    isRecommended: false,
    description:
      'Blus batik katun doby bertekstur timbul warna krem gading bersih dengan potongan rapi dan ritsleting belakang.',
    image: '/images/blus/blus-lereng-krem.webp',
    modelImage: '/images/blus/blus-lereng-krem-model.webp',
  }),

  // Kelompok 2: Tunik Kombinasi Batik Doby dan Toyobo (6 Varian)
  createSeedItem({
    id: 'tunik-parang-rusak',
    name: 'Tunik Kombinasi Doby & Toyobo Parang Rusak: Mocca',
    shortTitle: 'Tunik Kombinasi Batik Doby dan Toyobo',
    motifSubtitle: 'Mocca · Parang Rusak',
    group: 'Tunik Kombinasi Batik Doby dan Toyobo',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Doby + Toyobo · Wanita',
    price: 365000,
    isRecommended: true,
    description:
      'Tunik potongan panjang memadukan motif batik doby Parang Rusak dengan kain katun Toyobo polos warna mocca yang adem dan jatuh.',
    image: '/images/tunik/tunik-parang-rusak.webp',
    modelImage: '/images/tunik/tunik-parang-rusak-model.webp',
  }),
  createSeedItem({
    id: 'tunik-buketan-sage',
    name: 'Tunik Kombinasi Doby & Toyobo Buketan: Sage Green',
    shortTitle: 'Tunik Kombinasi Batik Doby dan Toyobo',
    motifSubtitle: 'Sage Green · Bunga & daun toska',
    group: 'Tunik Kombinasi Batik Doby dan Toyobo',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Doby + Toyobo · Wanita',
    price: 380000,
    isRecommended: true,
    description:
      'Tunik potongan panjang memadukan motif batik doby buketan dengan kain katun Toyobo polos yang adem dan jatuh.',
    image: '/images/tunik/tunik-buketan-sage.webp',
    modelImage: '/images/tunik/tunik-buketan-sage-model.webp',
  }),
  createSeedItem({
    id: 'tunik-ceplok-navy',
    name: 'Tunik Kombinasi Doby & Toyobo Ceplok: Navy',
    shortTitle: 'Tunik Kombinasi Batik Doby dan Toyobo',
    motifSubtitle: 'Navy · Bunga & daun',
    group: 'Tunik Kombinasi Batik Doby dan Toyobo',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Doby + Toyobo · Wanita',
    price: 375000,
    isRecommended: true,
    description:
      'Tunik potongan panjang memadukan motif batik doby ceplok klasik dengan lengan katun Toyobo navy yang adem dan jatuh.',
    image: '/images/tunik/tunik-ceplok-navy.webp',
    modelImage: '/images/tunik/tunik-ceplok-navy-model.webp',
  }),
  createSeedItem({
    id: 'tunik-tambal-bata',
    name: 'Tunik Kombinasi Doby & Toyobo Tambal: Bata Terakota',
    shortTitle: 'Tunik Kombinasi Batik Doby dan Toyobo',
    motifSubtitle: 'Bata Terakota · Floral & daun',
    group: 'Tunik Kombinasi Batik Doby dan Toyobo',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Doby + Toyobo · Wanita',
    price: 390000,
    isRecommended: true,
    description:
      'Tunik potongan panjang memadukan motif batik doby tambal bernuansa bata terakota dengan katun Toyobo polos yang adem dan jatuh.',
    image: '/images/tunik/tunik-tambal-bata.webp',
    modelImage: '/images/tunik/tunik-tambal-bata-model.webp',
  }),
  createSeedItem({
    id: 'tunik-nitik-abu',
    name: 'Tunik Kombinasi Doby & Toyobo Nitik: Abu Batu',
    shortTitle: 'Tunik Kombinasi Batik Doby dan Toyobo',
    motifSubtitle: 'Abu Batu · Nitik klasik',
    group: 'Tunik Kombinasi Batik Doby dan Toyobo',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Doby + Toyobo · Wanita',
    price: 360000,
    isRecommended: false,
    description:
      'Tunik potongan panjang memadukan motif batik doby nitik dengan kain katun Toyobo abu batu yang adem dan jatuh.',
    image: '/images/tunik/tunik-nitik-abu.webp',
    modelImage: '/images/tunik/tunik-nitik-abu-model.webp',
  }),
  createSeedItem({
    id: 'tunik-wahyu-tumurun',
    name: 'Tunik Kombinasi Doby & Toyobo Wahyu Tumurun: Hitam Sogan',
    shortTitle: 'Tunik Kombinasi Batik Doby dan Toyobo',
    motifSubtitle: 'Hitam Sogan · Patchwork',
    group: 'Tunik Kombinasi Batik Doby dan Toyobo',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Doby + Toyobo · Wanita',
    price: 410000,
    isRecommended: true,
    description:
      'Tunik potongan panjang memadukan motif batik doby Wahyu Tumurun hitam sogan dengan kain katun Toyobo polos yang adem dan jatuh.',
    image: '/images/tunik/tunik-wahyu-tumurun.webp',
    modelImage: '/images/tunik/tunik-wahyu-tumurun-model.webp',
  }),

  // Kelompok 3: Kemeja Batik Kombinasi Kerah Rempel (6 Varian)
  createSeedItem({
    id: 'kemeja-sidoasih-taupe',
    name: 'Kemeja Batik Kombinasi Kerah Rempel Sidoasih: Taupe',
    shortTitle: 'Kemeja Batik Kombinasi Kerah Rempel',
    motifSubtitle: 'Taupe · Geometris & bunga',
    group: 'Kemeja Batik Kombinasi Kerah Rempel',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Kombinasi · Kerah rempel',
    price: 245000,
    isRecommended: false,
    description:
      'Kemeja batik modern dengan aksen kerah rempel feminin nuansa taupe hangat, cocok untuk busana kerja maupun acara semi-formal.',
    image: '/images/kombinasi/kemeja-sidoasih-Taupe.webp',
    modelImage: '/images/kombinasi/kemeja-sidoasih-Taupe-model.webp',
  }),
  createSeedItem({
    id: 'kemeja-pamiluto-kopi',
    name: 'Kemeja Batik Kombinasi Kerah Rempel Pamiluto: Cokelat Kopi',
    shortTitle: 'Kemeja Batik Kombinasi Kerah Rempel',
    motifSubtitle: 'Cokelat Kopi · Ornamen geometris',
    group: 'Kemeja Batik Kombinasi Kerah Rempel',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Kombinasi · Kerah rempel',
    price: 255000,
    isRecommended: false,
    description:
      'Kemeja batik modern dengan aksen kerah rempel feminin warna cokelat kopi hangat, cocok untuk busana kerja maupun acara semi-formal.',
    image: '/images/kombinasi/kemeja-pamiluto-kopi.webp',
    modelImage: '/images/kombinasi/kemeja-pamiluto-kopi-model.webp',
  }),
  createSeedItem({
    id: 'kemeja-udan-liris',
    name: 'Kemeja Batik Kombinasi Kerah Rempel Udan Liris: Biru Langit',
    shortTitle: 'Kemeja Batik Kombinasi Kerah Rempel',
    motifSubtitle: 'Biru Langit · Bunga & daun',
    group: 'Kemeja Batik Kombinasi Kerah Rempel',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Kombinasi · Kerah rempel',
    price: 250000,
    isRecommended: false,
    description:
      'Kemeja batik modern dengan aksen kerah rempel feminin nuansa biru langit lembut, cocok untuk busana kerja maupun acara semi-formal.',
    image: '/images/kombinasi/kemeja-udan-liris.webp',
    modelImage: '/images/kombinasi/kemeja-udan-liris-model.webp',
  }),
  createSeedItem({
    id: 'kemeja-gringsing-kunyit',
    name: 'Kemeja Batik Kombinasi Kerah Rempel Gringsing: Kuning Kunyit',
    shortTitle: 'Kemeja Batik Kombinasi Kerah Rempel',
    motifSubtitle: 'Kuning Kunyit · Bunga warna-warni',
    group: 'Kemeja Batik Kombinasi Kerah Rempel',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Kombinasi · Kerah rempel',
    price: 260000,
    isRecommended: false,
    description:
      'Kemeja batik modern dengan aksen kerah rempel feminin warna kuning kunyit cerah, cocok untuk busana kerja maupun acara semi-formal.',
    image: '/images/kombinasi/kemeja-gringsing-kunyit.webp',
    modelImage: '/images/kombinasi/kemeja-gringsing-kunyit-model.webp',
  }),
  createSeedItem({
    id: 'kemeja-sawunggaling-bata',
    name: 'Kemeja Batik Kombinasi Kerah Rempel Sawunggaling: Merah Bata',
    shortTitle: 'Kemeja Batik Kombinasi Kerah Rempel',
    motifSubtitle: 'Merah Bata · Bunga & daun',
    group: 'Kemeja Batik Kombinasi Kerah Rempel',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Kombinasi · Kerah rempel',
    price: 275000,
    isRecommended: false,
    description:
      'Kemeja batik modern dengan aksen kerah rempel feminin warna merah bata elegan, cocok untuk busana kerja maupun acara semi-formal.',
    image: '/images/kombinasi/kemeja-sawunggaling-bata.webp',
    modelImage: '/images/kombinasi/kemeja-sawunggaling-bata-model.webp',
  }),
  createSeedItem({
    id: 'kemeja-semen-rama',
    name: 'Kemeja Batik Kombinasi Kerah Rempel Semen Rama: Hijau Botol',
    shortTitle: 'Kemeja Batik Kombinasi Kerah Rempel',
    motifSubtitle: 'Hijau Botol · Bunga warna-warni',
    group: 'Kemeja Batik Kombinasi Kerah Rempel',
    groupSubtitle: '6 pilihan warna dan motif',
    materialMeta: 'Kombinasi · Kerah rempel',
    price: 265000,
    isRecommended: false,
    description:
      'Kemeja batik modern dengan aksen kerah rempel feminin nuansa hijau botol, cocok untuk busana kerja maupun acara semi-formal.',
    image: '/images/kombinasi/kemeja-semen-rama.webp',
    modelImage: '/images/kombinasi/kemeja-semen-rama-model.webp',
  }),
];
