import { useEffect, useRef, useState } from "react";
import Swiper from "swiper";
import { A11y, Keyboard, Navigation, Zoom } from "swiper/modules";
import "swiper/css";
import "swiper/css/zoom";
import { NextIcon, PreviousIcon, SearchIcon } from "./Icons";
import styles from "./MenuSlider.module.css";
import type { MenuPicture } from "./menuPictures";

interface MenuSliderProps {
  readonly pictures: readonly MenuPicture[];
  readonly startIndex: number;
}

/** Loaded on its own when the pictures are opened, because of Swiper. */
export default function MenuSlider({ pictures, startIndex }: MenuSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const sliderRef = useRef<Swiper>(null);
  const [activeIndex, setActiveIndex] = useState(startIndex);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const slider = new Swiper(containerRef.current, {
      modules: [A11y, Keyboard, Navigation, Zoom],
      initialSlide: startIndex,
      spaceBetween: 16,
      // Its check for being in view adds the scroll of the page, which a dialog does not move with.
      keyboard: { enabled: true, onlyInViewport: false },
      navigation: { prevEl: previousRef.current, nextEl: nextRef.current, addIcons: false },
      zoom: { maxRatio: 3 },
      a11y: {
        prevSlideMessage: "الصفحة السابقة",
        nextSlideMessage: "الصفحة التالية",
        firstSlideMessage: "هذه أول صفحة",
        lastSlideMessage: "هذه آخر صفحة",
        slideLabelMessage: "صفحة {{index}} من {{slidesLength}}",
      },
      on: {
        slideChange: (swiper) => setActiveIndex(swiper.activeIndex),
        zoomChange: (_swiper, scale) => setIsZoomed(scale > 1),
      },
    });
    sliderRef.current = slider;
    return () => {
      slider.destroy();
    };
  }, [startIndex]);

  function showPicture(index: number) {
    sliderRef.current?.zoom.out();
    sliderRef.current?.slideTo(index);
  }

  function toggleZoom() {
    if (isZoomed) sliderRef.current?.zoom.out();
    else sliderRef.current?.zoom.in(2);
  }

  return (
    <div className={styles.slider}>
      <div className={styles.toolbar}>
        <nav className={styles.tabs} aria-label="صفحات القائمة">
          {pictures.map(({ id, title }, index) => (
            <button
              key={id}
              type="button"
              className={styles.tab}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => showPicture(index)}
            >
              {title}
            </button>
          ))}
        </nav>
        <button type="button" className={styles.zoom} onClick={toggleZoom}>
          <SearchIcon />
          {isZoomed ? "تصغير" : "تكبير"}
        </button>
      </div>
      <div ref={containerRef} className={`swiper ${styles.container}`} dir="rtl">
        <div className="swiper-wrapper">
          {pictures.map(({ id, full, width, height, alt }, index) => (
            <div key={id} className="swiper-slide">
              <div className="swiper-zoom-container">
                <img
                  src={full}
                  alt={alt}
                  width={width}
                  height={height}
                  loading={index === startIndex ? "eager" : "lazy"}
                />
              </div>
            </div>
          ))}
        </div>
        <button
          ref={previousRef}
          type="button"
          className={`${styles.arrow} ${styles.previous}`}
          aria-label="الصفحة السابقة"
        >
          <PreviousIcon />
        </button>
        <button
          ref={nextRef}
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          aria-label="الصفحة التالية"
        >
          <NextIcon />
        </button>
      </div>
    </div>
  );
}
