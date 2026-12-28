import type { Menu } from "../../../domain/menu";

/** A small menu with every case: several variants, no price, and two sections with one title. */
export const sampleMenu: Menu = [
  {
    id: "sweets",
    title: "الحلويات",
    sections: [
      {
        id: "featured",
        title: "مميز",
        products: [
          {
            id: "cheesecake",
            name: "تشيز كيك كيندر",
            variants: [{ id: "cheesecake", label: null, price: 6 }],
          },
          {
            id: "dubai",
            name: "كيكة دبي",
            variants: [
              { id: "dubai-8", label: null, price: 8 },
              { id: "dubai-12", label: null, price: 12 },
            ],
          },
          {
            id: "donut",
            name: "دونات",
            variants: [
              { id: "donut-kinder", label: "كيندر", price: 5 },
              { id: "donut-lotus", label: "لوتس", price: 5 },
            ],
          },
        ],
      },
      {
        id: "cakes",
        title: "قوالب الكيك",
        products: [
          {
            id: "cake-small",
            name: "حجم صغير",
            variants: [{ id: "cake-small", label: null, price: null }],
          },
        ],
      },
    ],
  },
  {
    id: "drinks",
    title: "مشروبات",
    sections: [
      {
        id: "iced-coffee",
        title: "مشروبات باردة",
        products: [
          {
            id: "iced-latte",
            name: "آيس لاتيه",
            variants: [{ id: "iced-latte", label: null, price: 12 }],
          },
        ],
      },
      {
        id: "mojito",
        title: "موهيتو",
        products: [
          {
            id: "mojito-villanova",
            name: "موهيتو ڤيلانوڤا",
            variants: [{ id: "mojito-villanova", label: null, price: 12 }],
          },
          {
            id: "mojito-tropical",
            name: "موهيتو استوائي",
            description: "مانجا + أناناس",
            variants: [{ id: "mojito-tropical", label: null, price: 12 }],
          },
        ],
      },
      {
        id: "cold-drinks",
        title: "مشروبات باردة",
        products: [{ id: "xl", name: "XL", variants: [{ id: "xl", label: null, price: 5 }] }],
      },
    ],
  },
];
