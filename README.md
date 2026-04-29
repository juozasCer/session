This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

browser testing script
```
    (async () => {
    const WARMUP = 10;
    const MEASUREMENTS = 30;
    const DELAY = 250;
    const results = [];
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const parseUs = (str) => parseInt(str.replace("µs", ""));

    const detect = await (await fetch("/api/auth/session")).json();
    if (!detect || !detect.strategy) {
        console.error("NOT LOGGED IN. Login first, then run again.");
        return;
    }
    console.log(`Strategy: ${detect.strategy}`);
    console.log(`Warming up (${WARMUP} requests)...`);

    for (let i = 0; i < WARMUP; i++) {
        await fetch("/api/auth/session");
        await fetch("/api/protected");
        await sleep(300);
    }

    for (let i = 1; i <= MEASUREMENTS; i++) {
        const s = await (await fetch("/api/auth/session")).json();
        await sleep(100);
        const a = await (await fetch("/api/protected")).json();
        const sUs = parseUs(s.verifyTime);
        const aUs = parseUs(a.verifyTime);
        results.push({ nr: i, session: sUs, api: aUs });
        console.log(`#${i}  Session: ${sUs}µs  API: ${aUs}µs`);
        if (i < MEASUREMENTS) await sleep(DELAY);
    }

    const sVals = results.map((r) => r.session);
    const aVals = results.map((r) => r.api);
    const avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
    const med = (a) => {
        const s = [...a].sort((x, y) => x - y);
        const m = Math.floor(s.length / 2);
        return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
    };

    console.log("\nNr\tSession\tAPI");
    results.forEach((r) => console.log(`${r.nr}\t${r.session}\t${r.api}`));
    console.log(`\nSession - Avg:${avg(sVals)} Med:${med(sVals)} Min:${Math.min(...sVals)} Max:${Math.max(...sVals)}`);
    console.log(`API     - Avg:${avg(aVals)} Med:${med(aVals)} Min:${Math.min(...aVals)} Max:${Math.max(...aVals)}`);
    })();
```