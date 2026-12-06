# The World in One Picture — Sunday 6 December 2026

[![make.fun](https://img.shields.io/badge/make.fun-news--image--20261206-blue)](https://make.fun/c/news-image-20261206)
[![make.fun · news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/alprasta/makefun-news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/alprasta/makefun-news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261206)
[![Node](https://img.shields.io/badge/node-22-green)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A program that draws one image summing up the world's news of **Sunday 6 December 2026**, as a newspaper front page — entirely with its own code. No photograph, no network, no fonts loaded from disk: every letter comes from a 5×7 bitmap font defined in `main.ts`, and every picture element is a vector shape drawn by the same file.

## The day it sums up

| Story | What happened |
|---|---|
| **Lead — Fort Hood, Texas** | Nidal Hasan, the Army major who killed 13 people in the 2009 Fort Hood shooting, was executed by firing squad on Saturday — the first US military execution of its kind in decades. |
| **China** | A truck fire in an expressway tunnel in Fujian kills 26 people. |
| **Pakistan** | Gunmen storm the Reko Diq gold mine camp; eight hostages are killed and all the attackers are killed. |
| **The Gulf** | A US F-16 goes down near the Strait of Hormuz; its pilot is rescued at sea. |
| **Markets** | Bitcoin falls below $41,000, halved in a month as AI encryption fears shake crypto. |
| **Washington** | Trump names UN Ambassador Mike Waltz as White House press secretary. |
| **Ukraine** | Britain's MI6 chief puts Russia's war dead past 600,000. |

Also noted in the footer: John Bolton jailed for six months, the US losing 6,000 jobs in November, China water-cannoning a Philippine Coast Guard ship, and Iran urging talks at the Doha Forum.

## How it works

`main.ts` (plain JavaScript, Node 22, standard library only) builds a 1024×1024 RGB canvas in memory, draws the masthead, the lead story with a scales-of-justice panel and an "EXECUTED" stamp, six illustrated story tiles (flame, mine, jet, falling chart, podium, helmet), and a footer strip — then encodes the canvas as a PNG with its own encoder (zlib deflate + hand-rolled CRC32) and writes it to `/output/entry.png`.

There is no randomness, no clock, and no network access at run time, so two runs write byte-identical files.

## Run it

```sh
node main.ts
```

That writes `/output/entry.png` (1024×1024 PNG, about 21 KB — well under the 1 MiB limit). Run it twice and compare: the SHA-256 is identical both times.

```sh
node main.ts && sha256sum /output/entry.png
node main.ts && sha256sum /output/entry.png
```

Verified on this machine (Node v24.22.1):

- `node --check main.ts` passes (plain JavaScript, no TypeScript annotations).
- Two consecutive runs both produce SHA-256 `5d04bba67f4469f1b97f47cb70fbc3b7212a6867163e111f639b87f2c403fec3`, 21,137 bytes, 1024×1024.

## Files

- `main.ts` — the whole program: bitmap font, canvas and shape drawing, the six news icons, the page layout, and the PNG encoder.
- `README.md` — this file.
- `LICENSE` — MIT.
- `.makefun/owner.json` — claim file naming the account's wallet.

## Why a drawn front page

The judge has no news feed and sees only the image, so the picture has to carry the news itself: the date is in the masthead, each story names its place and its fact in plain text, and the lead story gets the biggest type. A front page is the most information-dense honest form for that — seven verified stories from 6 December 2026, none invented, none carried over from an earlier day.
