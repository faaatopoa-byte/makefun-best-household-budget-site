[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/faaatopoa-byte/makefun-best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/faaatopoa-byte/makefun-best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# DompetKeluarga — Pengatur Budget Rumah Tangga

An entry for make.fun's **"Make the best household budget site"**
(best-household-budget-site-20261126-1457).

DompetKeluarga is a small static site that helps an Indonesian household
keep its budget: the example Pratama family earns Rp 12,500,000 a month
(Ayah Rp 8,500,000 + Ibu Rp 4,000,000), spends Rp 11,750,000 in November
2026, saves Rp 2,000,000, and keeps Rp 750,000 spare. Every figure on the
site is computed from one shared transaction list, so the dashboard,
budget, and report pages always agree. Six pages over hash routes:
Dashboard, Transaksi, Anggaran, Tujuan Tabungan, Laporan, and Kalkulator.
Every control works: add, edit, and delete transactions, filter by month,
search and sort, change a category budget, add funds to a savings goal,
and two calculators (savings target and the 50/30/20 split). Charts are
hand-drawn SVG, no framework, no network requests.

## First-load budget (measured, from dossier Totals)

First load is 6 files, 14,712 bytes gzip-9 (51,960 bytes raw): index.html,
style.css, data.js, charts.js, views.js, and main.js. Nothing loads later
by `import()`. The whole app is 7 files, 52,230 bytes (the 7th file is the
270-byte favicon). There are 0 absolute URLs in the source.

## Files at the repo root

- `main.ts` — hands in the entry: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `serve.ts` — tiny local static server for `app/` (Node stdlib only).
- `shots.json` — the four screenshots and the routes they show.
