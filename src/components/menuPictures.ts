import thumb1 from "../../images/1.png?w=240&quality=80&format=webp";
import full1 from "../../images/1.png?w=1055&quality=92&format=webp";
import thumb2 from "../../images/2.png?w=240&quality=80&format=webp";
import full2 from "../../images/2.png?w=1054&quality=92&format=webp";
import thumb3 from "../../images/3.png?w=240&quality=80&format=webp";
import full3 from "../../images/3.png?w=2108&quality=92&format=webp";
import { menu } from "../domain/menuData";

interface Picture {
  readonly thumb: string;
  readonly full: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

/** The picture of a printed page, with the id and the title of its page on the menu. */
export interface MenuPicture extends Picture {
  readonly id: string;
  readonly title: string;
}

const pictureByPage: Readonly<Record<string, Picture>> = {
  sweets: {
    thumb: thumb1,
    full: full1,
    width: 1055,
    height: 1491,
    alt: "الحلويات: الأصناف المميزة، الأصناف الرئيسية، الساندويشات، قوالب الكيك على الطلب",
  },
  coffee: {
    thumb: thumb2,
    full: full2,
    width: 1054,
    height: 1492,
    alt: "القهوة: المشروبات الساخنة، المشروبات الباردة، المشروبات الكلاسيكية",
  },
  cold: {
    thumb: thumb3,
    full: full3,
    width: 2108,
    height: 2984,
    alt: "الموهيتو والعصائر: موهيتو، V-FRESH، مشروبات طبيعية، ICE، مشروبات باردة",
  },
};

export const menuPictures: readonly MenuPicture[] = menu.flatMap(({ id, title }) => {
  const picture = pictureByPage[id];
  return picture ? [{ id, title, ...picture }] : [];
});
