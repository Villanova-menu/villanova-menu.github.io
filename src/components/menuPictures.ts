import picture1 from "../../images/1.png?w=1055&quality=92&format=webp";
import picture2 from "../../images/2.png?w=1054&quality=92&format=webp";
import picture3 from "../../images/3.png?w=2108&quality=92&format=webp";
import { menu } from "../domain/menuData";

interface Picture {
  readonly src: string;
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
    src: picture1,
    width: 1055,
    height: 1491,
    alt: "الحلويات: الأصناف المميزة، الأصناف الرئيسية، الساندويشات، قوالب الكيك على الطلب",
  },
  coffee: {
    src: picture2,
    width: 1054,
    height: 1492,
    alt: "القهوة: المشروبات الساخنة، المشروبات الباردة، المشروبات الكلاسيكية",
  },
  cold: {
    src: picture3,
    width: 2108,
    height: 2984,
    alt: "الموهيتو والعصائر: موهيتو، V-FRESH، مشروبات طبيعية، ICE، مشروبات باردة",
  },
};

export const menuPictures: readonly MenuPicture[] = menu.flatMap(({ id, title }) => {
  const picture = pictureByPage[id];
  return picture ? [{ id, title, ...picture }] : [];
});
