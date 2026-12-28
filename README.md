# Villanova menu

The page customers see after scanning the QR code: https://villanova-menu.github.io/

They pick what they want, write their name and send the order to the shop's WhatsApp. The page only opens WhatsApp with the order written out; the customer presses send there.

## Change the menu

- **A product or a price:** `src/domain/menuData.ts`. Change the name or the number, but keep the `id`: orders that customers have not sent yet refer to it. A new product needs a new `id`. A product without a price gets `null`.
- **The menu pictures:** replace `1.png`, `2.png` or `3.png` in `images/`, keeping the name.
- **The phone number that gets the orders:** `src/domain/shop.ts`, with the country code.
- **The ways to get an order (توصيل, استلام شخصي):** `handovers` in `src/domain/order.ts`.

Commit to `main` and push. The page updates after a few minutes, once all checks pass. If a check fails after renaming or removing a product, a test in `src/test/` still uses the old one. The printed QR code stays the same.

## What is where

- `src/domain/`: the menu, the cart, the search and the WhatsApp message, without any user interface
- `src/hooks/`: the saved cart and the section being read
- `src/components/`: what is on the screen, each with its own styles
- `src/test/`: `unit/` tests the parts, `e2e/` tests the finished page in a browser
- `images/`: the menu pictures and the logo
- `public/`: files that are served as they are, such as the font and the icon
- `qr/`: the QR code. Use the SVG for print.

## Work on it

Install [pnpm](https://pnpm.io/installation). It downloads everything else, including [Bun](https://bun.sh), which runs the tools. Node.js is not needed.

```sh
pnpm install
pnpm dev        # the page, updating as you edit
pnpm format     # tidies the code
pnpm check      # lint, types, unused code, unit tests and build
pnpm test:e2e   # browser tests of the last build
pnpm qr         # makes the QR code again and checks that it scans
```

The browser tests need two browsers once: `pnpm exec bun --bun playwright install chromium webkit`. They never contact WhatsApp.

**Another way to send orders**, next to WhatsApp or instead of it: implement `OrderChannel` from `src/domain/order.ts`, as `src/domain/whatsapp.ts` does, and use it in `src/domain/shop.ts`.

## Deployment

`.github/workflows/ci.yml` checks every pull request. On `main` it also publishes the page it has just tested to GitHub Pages.

This needs one change, once, when this version is merged: in the repository's Settings, under Pages, set the source to "GitHub Actions". Or run:

```sh
gh api -X PUT repos/Villanova-menu/villanova-menu.github.io/pages -f build_type=workflow
```

If the first deployment ran before that and failed, run it again from the Actions tab.

---

Built with [Swiper](https://swiperjs.com) (MIT) and [Vazirmatn](https://github.com/rastikerdar/vazirmatn) (OFL).
