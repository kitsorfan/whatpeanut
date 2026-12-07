<img width="1200" height="630" alt="og" src="https://github.com/user-attachments/assets/5f677921-81c2-42fe-b7ec-c487b1cabfd1" /># whatPeanut? 🥜

Shell or no shell? You're in the supermarket. One bag has 400 g of peanuts in the shell, another has 600 g already shelled, and the prices differ. Which one gives you more actual nut per euro?

Type in the price and weight of each pack. The app tells you the winner, how much cheaper it is, and the price at which the other pack would tie.


<img width="1200" height="630" alt="og" src="https://github.com/user-attachments/assets/c89fc3de-02ff-465f-a0a3-db356ced27e9" />



## The formula

```
€ per kg of real nut = price ÷ (weight in kg × share of the weight that is nut)
```

Shelled packs are 100 % nut. In-shell packs are only partly nut:

| Nut | Nut share of in-shell weight | Shelled is worth it below in-shell €/kg × |
|---|---|---|
| Peanuts | ~70 % (65–75) | ×1.43 |
| Pistachios | ~53 % (50–56) | ×1.89 |
| Almonds, hard shell | ~35 % (25–40) | ×2.86 |
| Almonds, soft shell | ~60 % | ×1.67 |
| Walnuts | ~45 % (40–50) | ×2.22 |
| Hazelnuts | ~48 % (42–52) | ×2.08 |

These are typical averages. Real bags vary with variety, size and moisture, so the app has a slider to set your own %. For an exact figure, weigh 100 g in the shell, shell them and weigh the kernels.

## Run it

```bash
npm install
npm run dev     # local dev server
npm test        # unit tests for the maths
npm run build   # production build in dist/
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repo, on the `main` branch.
2. In the repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` builds, tests and deploys the site through `.github/workflows/deploy.yml`.

The build uses relative paths (`base: './'`), so it works at `username.github.io/<repo>/` and at `username.github.io/`.

## Tech

React, TypeScript and Vite. The background is a full-screen three.js scene, built with @react-three/fiber: nuts drift through dark green fog and spin when a winner appears. Every nut is generated in code, with no model files. The 3D chunk loads after the calculator, so the app is usable right away on slow supermarket mobile data. It also stays still for people who prefer reduced motion.

## Credits

Made by Kitsos Orfanopoulos ([www.kitsorfan.com](https://www.kitsorfan.com)).
