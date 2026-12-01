<p><img src="public/favicon.svg" width="72" alt="SecondByte logo"></p>

# Second Byte

[![CI](https://github.com/jordicassar/SecondByte/actions/workflows/ci.yml/badge.svg)](https://github.com/jordicassar/SecondByte/actions/workflows/ci.yml)
[![Deploy](https://github.com/jordicassar/SecondByte/actions/workflows/deploy.yml/badge.svg)](https://github.com/jordicassar/SecondByte/actions/workflows/deploy.yml)
[![CodeQL](https://github.com/jordicassar/SecondByte/actions/workflows/codeql.yml/badge.svg)](https://github.com/jordicassar/SecondByte/actions/workflows/codeql.yml)

**Live site: https://jordicassar.github.io/SecondByte/**

Second Byte is a storefront for certified refurbished phones, laptops and tablets. Every listing is one physical device, and each one comes with a **Device Passport**: battery health, functional test results, parts replaced, and a NIST SP 800-88 data-erasure certificate.

![Home page](docs/screenshots/home.png)

## What this repo is

This is the **working frontend prototype** of the Phase II design. It is a static React app with mock data and no backend. The AWS architecture (API Gateway, Lambda, DynamoDB, S3, Cognito) is the production plan and is shown in the diagram and cost estimate. It is not built here.

All data access goes through one file, [`src/lib/api.ts`](src/lib/api.ts). Today it reads the JSON in [`src/data/`](src/data/). In production the same functions (`getUnits`, `getUnit`, `getQuote`) would call API Gateway. No page would need to change.

<!-- Add the AWS diagram at docs/architecture.png, then uncomment:
![AWS architecture](docs/architecture.png)
-->

## Pages

| Page | Route | What it shows |
| --- | --- | --- |
| Home | `/#/` | Savings claim, value props (price, Passport, warranty), best sellers, trade-in call to action |
| Shop | `/#/shop` | Filter by category, grade, minimum battery health and price |
| Product | `/#/product/SB-IP14-0042` | Device Passport, price vs. new, protection plan toggle, add to cart |
| Trade-In | `/#/trade-in` | Model and condition questions, instant quote locked for 14 days |
| Cart | `/#/cart` | Protection plan per item, student discount (`STUDENT10`), total |
| Checkout | `/#/checkout` | Mock form (Stripe in production), confirmation screen |
| How We Refurbish | `/#/how-we-refurbish` | 6-step process, A/B/C grading, NIST erasure, warranty and returns |

| Shop | Product + Device Passport |
| --- | --- |
| ![Shop](docs/screenshots/shop.png) | ![Product](docs/screenshots/product.png) |
| **Trade-In** | **How We Refurbish** |
| ![Trade-In](docs/screenshots/trade-in.png) | ![How we refurbish](docs/screenshots/refurbish.png) |

## Not built (by design)

Login, a real backend, real payments and real IMEI checks are out of scope. Prices, inventory and trade-in values are placeholders. The device images are illustrations, not photos of real stock. The cart is saved in the browser's `localStorage`.

## Tech

React 19 + TypeScript, Vite, Tailwind CSS 4, React Router (`HashRouter`, so refreshing any page works on static hosting). It deploys to GitHub Pages through [GitHub Actions](.github/workflows/deploy.yml) on every push to `main`. The build uses relative asset paths (`base: './'`), so the same output also runs on AWS Amplify Hosting unchanged.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## CI/CD and branch rules

`main` is protected. Every change goes through a pull request, and it can only merge once these checks pass:

| Check | What it does |
| --- | --- |
| **Lint, typecheck, test, build** | `npm ci`, `npm audit` (fails on high/critical), oxlint with warnings as errors, `tsc`, Vitest unit tests, production build |
| **Dependency review** | Blocks PRs that add a dependency with a known high-severity vulnerability |
| **CodeQL analysis** | Static security analysis of the TypeScript and the workflows (also runs weekly) |

When a PR merges, [`deploy.yml`](.github/workflows/deploy.yml) re-runs the full CI on the merged commit and publishes the exact build it tested. If CI fails, nothing deploys. Dependabot opens weekly update PRs for npm packages and Actions.

The tests cover the mock data (business rules like the 85% battery minimum), the trade-in quote math, and the cart (totals, protection plans, student discount, persistence):

```bash
npm test          # run once
npm run test:watch
```

## Project layout

```
src/
  components/   Navbar, Footer, ProductCard, GradeBadge, BatteryBadge, PassportPanel, PriceVsNew, DeviceArt
  pages/        Home, Shop, Product, TradeIn, Cart, Checkout, HowWeRefurbish
  context/      CartContext (cart state + localStorage)
  data/         units.json (12 mock devices), tradeInPrices.json
  lib/api.ts    the single data-access layer
```
