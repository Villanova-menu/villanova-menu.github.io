import type { Menu, Product } from "./menu";

/** A product sold in one form. Without a price, the shop sets it on request. */
function item(id: string, name: string, price: number | null, description?: string): Product {
  return {
    id,
    name,
    ...(description && { description }),
    variants: [{ id, label: null, price }],
  };
}

/** The printed menu, word for word. To change a product or a price, change it here. */
export const menu: Menu = [
  {
    id: "sweets",
    title: "الحلويات",
    sections: [
      {
        id: "featured",
        title: "مميز",
        products: [
          item("cheesecake-blueberry", "تشيز كيك بلوبيري", 6),
          item("cheesecake-kinder", "تشيز كيك كيندر", 6),
          item("cheesecake-chocolate", "تشيز كيك شوكولاتة", 6),
          item("cheesecake-pistachio", "تشيز كيك بستاشيو", 6),
          item("cheesecake-lotus", "تشيز كيك لوتس", 6),
          item("nescafe-cake-slice", "كيكة النسكافيه", 6),
          {
            id: "dubai-cake",
            name: "كيكة دبي",
            variants: [
              { id: "dubai-cake-8", label: null, price: 8 },
              { id: "dubai-cake-12", label: null, price: 12 },
            ],
          },
          item("fashafeesh-10", "فشافيش 10 حبات", 10),
          item("ice-cream-cup", "كاسة بوظة", 5),
          {
            id: "donut",
            name: "دونات",
            variants: [
              { id: "donut-chocolate", label: "شوكولاته", price: 5 },
              { id: "donut-kinder", label: "كيندر", price: 5 },
              { id: "donut-lotus", label: "لوتس", price: 5 },
              { id: "donut-pistachio", label: "بستاشيو", price: 5 },
            ],
          },
        ],
      },
      {
        id: "main",
        title: "الأصناف الرئيسية",
        products: [
          item("ambaleh-classic", "امبليه كلاسيك", 25),
          item("ambaleh-chocolate", "امبليه شوكولاتة", 25),
          item("qashtouta-small", "قشطوطة صغير", 10),
          item("qashtouta-plain", "قشطوطة سادة", 15),
          item("qashtouta-fruit", "قشطوطة فواكه", 20),
          item("qashtouta-dubai", "قشطوطة دبي", 20),
          item("qashtouta-kinder", "قشطوطة كندر", 20),
          item("qashtouta-oreo", "قشطوطة اوريو", 20),
          item("nescafe-cake", "كيكة النسكافيه", 10),
          item("kimo-cake", "كيمو كيك", 15),
          item("poppy-seed-cake", "كيكة الخشخش", 10),
        ],
      },
      {
        id: "sandwiches",
        title: "ساندويشات",
        products: [
          item("sandwich-sausage-cheese", "ساندويش نقانق مع جبنة", 8),
          item("sandwich-salami-cheese", "ساندويش سلامي مع جبنة", 8),
          item("sandwich-roast-beef", "ساندويش روست بيف", 8),
        ],
      },
      {
        id: "cakes",
        title: "قوالب الكيك (على الطلب)",
        products: [
          item("cake-small", "حجم صغير", null),
          item("cake-medium", "حجم وسط", null),
          item("cake-large", "حجم كبير", null),
        ],
      },
    ],
  },
  {
    id: "coffee",
    title: "القهوة",
    sections: [
      {
        id: "hot",
        title: "مشروبات ساخنة",
        products: [
          item("espresso", "اسبريسو", 8),
          item("americano", "امريكانو", 9),
          item("cappuccino-espresso", "كابتشينو اسبرسو", 10),
          item("french-vanilla", "فرينش فانيلا", 10),
          item("hot-chocolate", "هوت شوكليت", 10),
          item("nescafe-espresso", "نسكافيه اسبريسو", 10),
          item("chai-latte", "شاي لاتيه", 10),
          item("salted-caramel", "سولتيد كاراميل", 10),
          item("oreo-latte", "اوريو لاتيه", 10),
          item("caramel-latte", "كارميل لاتيه", 10),
          item("french-hazelnut", "فرنش بندق", 10),
          item("hot-vanilla", "هوت فانيلا", 10),
          item("spanish-latte", "سبانيش لاتيه", 10),
          item("lotus", "لوتس", 10),
          item("latte", "لاتيه", 10),
          item("mocha", "موكا", 10),
          item("pistachio", "بستاشيو", 10),
        ],
      },
      {
        id: "iced-coffee",
        title: "مشروبات باردة",
        products: [
          item("iced-latte", "ايس لاتيه", 12),
          item("iced-cappuccino", "ايس كابتشينو", 12),
          item("iced-spanish-latte", "سبانيش لاتيه", 12),
          item("iced-mocha", "ايس موكا", 12),
          item("iced-americano", "ايس امريكانو", 12),
        ],
      },
      {
        id: "classic",
        title: "مشروبات كلاسيكية",
        products: [
          item("arabic-coffee", "قهوة عربية", 3),
          item("elite-coffee", "قهوة عيليت", 3),
          item("tea", "شاي", 3),
          item("choco", "شوكو", 4),
          item("nescafe", "نسكافيه", 3),
          item("sahlab", "سحلب", 4),
          item("herbal-tea", "زهورات", 3),
          item("ginger-honey", "زنجبيل وعسل", 4),
          item("cappuccino", "كابتشينو", 3),
        ],
      },
    ],
  },
  {
    id: "cold",
    title: "موهيتو وعصائر",
    sections: [
      {
        id: "mojito",
        title: "موهيتو",
        products: [
          item("mojito-sunset", "موهيتو الغروب", 12, "مانجا + أناناس"),
          item("mojito-berries", "موهيتو بيريز", 12, "بلوبيري + ميكس بيريز"),
          item("mojito-volcano", "موهيتو البركان", 12, "فراولة + بسفلورا"),
          item("mojito-bubbly", "موهيتو بوبلي", 12, "ببل جام + فراولة"),
          item("mojito-wave", "موهيتو موج", 12, "خوخ + ليمون"),
          item("mojito-breeze", "موهيتو نسمة", 12, "بطيخ + نعنع"),
          item("mojito-tropical", "موهيتو استوائي", 12, "مانجا + خوخ"),
          item("mojito-toutan", "موهيتو توتان", 12, "ميكس بيريز + فراولة"),
          item("mojito-soul", "موهيتو سول", 12, "أناناس + بسفلورا"),
          item("mojito-villanova", "موهيتو ڤيلانوڤا", 12),
        ],
      },
      {
        id: "v-fresh",
        title: "V-FRESH",
        products: [
          item("lambada", "لمبادا", 12, "فراولة + ليمون"),
          item("havana", "هاڤانا", 12, "بلوبيري + ليمون"),
          item("casablanca", "كازابلانكا", 12, "فراولة + بسفلورا"),
          item("pina-colada", "بيناكولادا", 12, "أناناس + جوز هند"),
          item("cabana", "كابانا", 12, "بطيخ + بلوبيري"),
        ],
      },
      {
        id: "natural",
        title: "مشروبات طبيعية",
        products: [
          item("orange-juice", "عصير برتقال", 10),
          item("carrot-juice", "عصير جزر", 10),
          item("lemon-mint-juice", "عصير ليمون ونعنع", 10),
          item("pomegranate-juice", "عصير رمان", 12),
          item("natural-cocktail", "كوكتيل طبيعي", 15),
        ],
      },
      {
        id: "ice",
        title: "ICE",
        products: [
          item("ice-coffee", "ايس كوفي", 12),
          item("ice-tea", "ايس تي", 12),
          item("ice-vanilla", "ايس فانيلا", 12),
          item("ice-passion-fruit", "ايس بسفلورا", 12),
        ],
      },
      {
        id: "cold-drinks",
        title: "مشروبات باردة",
        products: [item("xl", "XL", 5), item("blu", "BLU", 4), item("soda", "SODA", 3)],
      },
    ],
  },
];
