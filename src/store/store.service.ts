import { Injectable } from '@nestjs/common';

@Injectable()
export class StoreService {
  private readonly storeInfo = {
    name: 'Fawwaz Collection',
    address: 'Lantai Dasar Blok H18 No. 3, Thamrin City',
    hours: 'Setiap hari, pukul 07.30 – 17.00 WIB',
    whatsappNumber: '6281381787487',
    whatsappDisplay: '+62 813-8178-7487',
  };

  private readonly categories = [
    {
      title: 'Batik Wanita',
      subtitle: 'Blus & tunik',
      to: '/koleksi/wanita',
      image: '/images/cat-Wanita.webp',
    },
    {
      title: 'Setelan / One-Set',
      subtitle: 'Serasi dalam satu gaya',
      to: '/koleksi/setelan',
      image: '/images/cat-setelan.webp',
    },
    {
      title: 'Kemeja Batik Pria',
      subtitle: 'Klasik, penuh karakter',
      to: '/koleksi/pria',
      image: '/images/cat-pria.webp',
    },
    {
      title: 'Sarimbit & Seragam',
      subtitle: 'Kebersamaan yang bermakna',
      to: '/koleksi/sarimbit',
      image: '/images/cat-sarimbit.webp',
    },
  ];

  private readonly config = {
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    groupOrder: [
      'Blus Batik Doby Ritsleting Belakang',
      'Tunik Kombinasi Batik Doby dan Toyobo',
      'Kemeja Batik Kombinasi Kerah Rempel',
    ],
    csTopics: ['Tanya Stok', 'Pesanan Seragam', 'Grosir / Kodian', 'Lainnya'],
    shippingServices: [
      { id: 'jne-reg', label: 'JNE REG (2–3 hari)', fee: 18000 },
      { id: 'jne-yes', label: 'JNE YES (1 hari)', fee: 32000 },
    ],
  };

  getInfo() {
    return this.storeInfo;
  }

  getCategories() {
    return this.categories;
  }

  getConfig() {
    return this.config;
  }
}
