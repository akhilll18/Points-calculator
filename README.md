# Cards Points Tracker

A local-first, round-based Cards points tracker built with Vite, React, TypeScript, Tailwind CSS, and shadcn/ui. Player names, round scores, game phase, voice preference, and score limit are saved in this browser.

## Run

```sh
npm install
npm run dev
```

Open http://localhost:5173/.

## Verify

```sh
npm run build
npx tsc -b
npm run lint
```

## Scoring

Enter each player's reported points per round. Totals are summed across saved rounds. The player with the lowest total wins when the game ends. An entirely empty round cannot be saved; individual empty scores count as zero.