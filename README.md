# Villanova menu

The page customers see after scanning the QR code: https://villanova-menu.github.io/

- `images/`: the three menu pictures and the logo
- `src/`: the page
- `docs/`: the finished page, which GitHub Pages serves
- `qr/`: the QR code. Use the SVG for print.

## Change the menu

Replace a picture in `images/`, keeping its name. If its size is different, change the size in `src/index.html` too. Then run:

```sh
bun install
bun run build
```

Commit and push. The page updates after a minute and the printed QR code stays the same.

Built with [Swiper](https://swiperjs.com) (MIT) and [Vazirmatn](https://github.com/rastikerdar/vazirmatn) (OFL).
