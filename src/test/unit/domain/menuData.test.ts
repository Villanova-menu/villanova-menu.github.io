import { describe, expect, it } from "vitest";
import { menu } from "../../../domain/menuData";

type PrintedPrice = number | readonly number[] | null;

/** Read off the pictures of the printed menu, not off menuData.ts: that is what makes this a check. */
const printed: Record<string, Record<string, PrintedPrice>> = {
  // images/1.png
  "featured: مميز": {
    "تشيز كيك بلوبيري": 6,
    "تشيز كيك كيندر": 6,
    "تشيز كيك شوكولاتة": 6,
    "تشيز كيك بستاشيو": 6,
    "تشيز كيك لوتس": 6,
    "كيكة النسكافيه": 6,
    "كيكة دبي": [8, 12],
    "فشافيش 10 حبات": 10,
    "كاسة بوظة": 5,
    "دونات: شوكولاته، كيندر، لوتس، بستاشيو": [5, 5, 5, 5],
  },
  "main: الأصناف الرئيسية": {
    "امبليه كلاسيك": 25,
    "امبليه شوكولاتة": 25,
    "قشطوطة صغير": 10,
    "قشطوطة سادة": 15,
    "قشطوطة فواكه": 20,
    "قشطوطة دبي": 20,
    "قشطوطة كندر": 20,
    "قشطوطة اوريو": 20,
    "كيكة النسكافيه": 10,
    "كيمو كيك": 15,
    "كيكة الخشخش": 10,
  },
  "sandwiches: ساندويشات": {
    "ساندويش نقانق مع جبنة": 8,
    "ساندويش سلامي مع جبنة": 8,
    "ساندويش روست بيف": 8,
  },
  "cakes: قوالب الكيك (على الطلب)": {
    "حجم صغير": null,
    "حجم وسط": null,
    "حجم كبير": null,
  },
  // images/2.png
  "hot: مشروبات ساخنة": {
    اسبريسو: 8,
    امريكانو: 9,
    "كابتشينو اسبرسو": 10,
    "فرينش فانيلا": 10,
    "هوت شوكليت": 10,
    "نسكافيه اسبريسو": 10,
    "شاي لاتيه": 10,
    "سولتيد كاراميل": 10,
    "اوريو لاتيه": 10,
    "كارميل لاتيه": 10,
    "فرنش بندق": 10,
    "هوت فانيلا": 10,
    "سبانيش لاتيه": 10,
    لوتس: 10,
    لاتيه: 10,
    موكا: 10,
    بستاشيو: 10,
  },
  "iced-coffee: مشروبات باردة": {
    "ايس لاتيه": 12,
    "ايس كابتشينو": 12,
    "سبانيش لاتيه": 12,
    "ايس موكا": 12,
    "ايس امريكانو": 12,
  },
  "classic: مشروبات كلاسيكية": {
    "قهوة عربية": 3,
    "قهوة عيليت": 3,
    شاي: 3,
    شوكو: 4,
    نسكافيه: 3,
    سحلب: 4,
    زهورات: 3,
    "زنجبيل وعسل": 4,
    كابتشينو: 3,
  },
  // images/3.png
  "mojito: موهيتو": {
    "موهيتو الغروب (مانجا + أناناس)": 12,
    "موهيتو بيريز (بلوبيري + ميكس بيريز)": 12,
    "موهيتو البركان (فراولة + بسفلورا)": 12,
    "موهيتو بوبلي (ببل جام + فراولة)": 12,
    "موهيتو موج (خوخ + ليمون)": 12,
    "موهيتو نسمة (بطيخ + نعنع)": 12,
    "موهيتو استوائي (مانجا + خوخ)": 12,
    "موهيتو توتان (ميكس بيريز + فراولة)": 12,
    "موهيتو سول (أناناس + بسفلورا)": 12,
    "موهيتو ڤيلانوڤا": 12,
  },
  "v-fresh: V-FRESH": {
    "لمبادا (فراولة + ليمون)": 12,
    "هاڤانا (بلوبيري + ليمون)": 12,
    "كازابلانكا (فراولة + بسفلورا)": 12,
    "بيناكولادا (أناناس + جوز هند)": 12,
    "كابانا (بطيخ + بلوبيري)": 12,
  },
  "natural: مشروبات طبيعية": {
    "عصير برتقال": 10,
    "عصير جزر": 10,
    "عصير ليمون ونعنع": 10,
    "عصير رمان": 12,
    "كوكتيل طبيعي": 15,
  },
  "ice: ICE": {
    "ايس كوفي": 12,
    "ايس تي": 12,
    "ايس فانيلا": 12,
    "ايس بسفلورا": 12,
  },
  "cold-drinks: مشروبات باردة": { XL: 5, BLU: 4, SODA: 3 },
};

const sections = menu.flatMap((page) => page.sections);
const products = sections.flatMap((section) => section.products);
const variants = products.flatMap((product) => product.variants);

/** The menu in the shape of the printed one: labels after the name, the description in brackets. */
function asPrinted() {
  return sections.map((section) => [
    `${section.id}: ${section.title}`,
    section.products.map(({ name, description, variants }) => {
      const labels = variants.flatMap(({ label }) => label ?? []);
      const [first, ...others] = variants.map(({ price }) => price);
      return [
        name +
          (labels.length > 0 ? `: ${labels.join("، ")}` : "") +
          (description ? ` (${description})` : ""),
        others.length > 0 ? [first, ...others] : first,
      ];
    }),
  ]);
}

describe("menu", () => {
  it("says what the printed menu says, in its order", () => {
    const expected = Object.entries(printed).map(([title, items]) => [
      title,
      Object.entries(items),
    ]);
    expect(asPrinted()).toEqual(expected);
  });

  it("has 85 products", () => {
    expect(products).toHaveLength(85);
  });

  it.each([
    ["page", menu],
    ["section", sections],
    ["product", products],
    ["variant", variants],
  ])("has unique %s ids", (_, items) => {
    const ids = items.map(({ id }) => id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("has whole positive prices, missing only for the cakes to order", () => {
    for (const section of sections) {
      const prices = section.products.flatMap((p) => p.variants.map(({ price }) => price));
      const isValid = (price: number | null) =>
        section.id === "cakes" ? price === null : Number.isInteger(price) && Number(price) > 0;
      expect(
        prices.filter((price) => !isValid(price)),
        section.id,
      ).toEqual([]);
    }
  });
});
