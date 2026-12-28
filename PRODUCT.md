# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS with one small script and no build step, served by GitHub Pages from the default branch root. Confirmed in the brief: plain HTML/CSS is preferred so Pages can serve the site as-is. Inferred label: no framework, no bundler.

## Users

People arriving at codewizard.id to find which apps the studio makes and where each one lives. The first concrete audience is someone evaluating Chartwizard, a Windows desktop app for charting and screening stocks on the Indonesia Stock Exchange (IDX/BEI). Inferred from the brief; not separately interviewed. This session had no structured question tool, and the decision page cannot start before this file exists, so unmarked facts below are taken from the task brief and marked where they are inference.

## Product Purpose

Codewizard is a small AI studio that makes software for people and for AI agents, and the home of several apps. This site is the umbrella landing page at the apex domain codewizard.id. Products live on their own subdomain, `<product>.codewizard.id`, except zchat, which links to its GitHub repository. Success means a visitor understands the studio, can open each product, and a maintainer can add the next product from one data list.

## Positioning

A short studio index, not a product manual and not a company brochure. The page names the studio, lists real products with their real homes, and stays quiet about apps that do not exist yet. It does not speak for chart.codewizard.id and does not describe itself as affiliated with CODE WIZARD INC (codewizard.com) or Code Wiz (codewiz.com).

## Operating Context

Visitors open the apex domain in a browser, on a phone or a laptop, often in ordinary daylight. GitHub Pages serves the files. The first product is sold elsewhere (Lynk) and documented on its own subdomain; this page only introduces it and links out.

## Capabilities and Constraints

- Bahasa Indonesia is the page language. An English toggle was optional and is skipped so the page stays uncluttered.
- Products render from one list (`products.js`). A no-JS fallback repeats those same entries in the HTML.
- The first product is Chartwizard: an open-source Windows desktop app for charting, pattern scanning, screening, and sector analysis of IDX/BEI stocks, with a Pro Research add-on for backtesting. Pro is sold via Lynk; the owner asked (2026-10-29) to keep plan and prices off this page, so the card shows platform and market only. The card links to https://chart.codewizard.id.
- The second product is Running Trade Radar: a Chrome extension that reads Stockbit's Running Trade in the visitor's own tab and flags notable tape activity, with session recording and replay. Added 2026-12-01 at the owner's request. The card says it is not affiliated with Stockbit, shows platform and market only, and links to https://traderadar.codewizard.id. Its picture is a running trading-floor ticker with invented codes and prices, changed 2026-12-28 at the owner's request.
- The third product is zchat: an open-source (MIT) terminal chat app where anyone can host a room. Added 2026-12-23 at the owner's request. It has no subdomain, so the card links to https://github.com/anggakawa/zchat. It shows platform and license.
- The fourth product is Brain: shared graph memory for AI agents over MCP, in open beta. Added 2026-12-28 at the owner's request. The card shows platform and status, leaves plan limits and price to the product's own site, and links to https://brain.codewizard.id.
- Each product has a sentence for agents, shown in the Agen view: Chartwizard, zchat, and Brain connect over MCP; Running Trade Radar has no agent feature and says so. Checked against each product on 2026-12-28.
- The live list is Chartwizard, Running Trade Radar, zchat, then Brain. A `segera` status still renders a product without a link if one is added later. There is no coming-soon slot on the page right now.
- `CNAME` contains exactly `codewizard.id`. A designed `404.html` is required.
- Do not change anything related to chart.codewizard.id or the repository anggakawa/chartwizard-releases. Do not invent customers, testimonials, benchmarks, or features beyond the brief.
- No contact section for now. The footer is the copyright line only.
- Copyright line names Codewizard.

## Brand Commitments

- The name is Codewizard, one word. Do not restyle it as “Code Wizard” or reuse names, logos, or taglines from codewizard.com or codewiz.com.
- Visual direction, chosen by the owner on 2026-12-28: turmeric and aubergine (“Kunyit”), an Manusia / Agen switch that swaps the two, and one particle swarm that is the emblem in the hero and a picture for each product below. The hero line is “Manusia dan AI, satu gelombang.” It replaces the earlier monochrome page with the wireframe globe. No contact section yet. Recorded in `DESIGN.md` and `styles.css`.
- Proper title, description, robots meta, and Open Graph/Twitter tags. JSON-LD describes Codewizard, the website, and all four products; `robots.txt`, `sitemap.xml`, and `llms.txt` keep the site discoverable. A simple original favicon.
- Footer: copyright Codewizard only, until a contact block is requested.
- The visual system is recorded in `DESIGN.md` and applied through custom properties in `styles.css`. Normative values live in those two files and must stay in step.

## Design System

Two colours, one typeface, square corners, one swarm. Tokens are CSS custom properties; what each is for is in `DESIGN.md`.

Color: `--color-kunyit` and `--color-terung` are the two source colours. `--color-paper` and `--color-ink` point at them and swap in the Agen view. `--color-secondary`, `--color-idle`, and `--color-rule` are mixed from paper and ink.

Type: `--font-sans` (Instrument Sans), `--font-size-display`, `--font-size-headline`, `--font-size-title`, `--font-size-lead`, `--font-size-body`, `--font-size-nav`, `--font-size-label`, `--font-size-mark`, `--font-weight-regular`, `--font-weight-semibold`, `--line-height-display`, `--line-height-title`, `--line-height-lead`, `--line-height-body`, `--letter-spacing-display`, `--letter-spacing-mark`, `--letter-spacing-lead`, `--letter-spacing-action`.

Spacing: `--space-1` through `--space-10`, plus `--space-sheet-x`, `--space-gutter`, and `--space-section`. Roles built on them: `--space-text`, `--space-action`, `--space-pair`, `--space-stage`, `--space-column`, `--space-row`.

Size: `--size-sheet`, `--size-measure`, `--size-header`, `--size-tap`, `--size-button`, `--size-hairline`.

Border: `--border-hairline`, `--border-control`, `--border-focus`.

Radius: `--radius-none` is `0`.

Motion: `--ease-arrive`, `--ease-swap`, `--shift-nudge`, `--opacity-pressed`, `--duration-feedback` (150ms), `--duration-nudge` (300ms), `--duration-settle` (500ms), `--duration-wipe` (560ms).

## Evidence on Hand

- Repository started as a README only (`codewizard-site`).
- Product facts are only those in the task brief. There is no screenshot, logo file, or price page in this repo.
- Absence: do not fabricate Chartwizard interface captures, user counts, or review quotes.

## Product Principles

- Say only what the studio can point to.
- One list of products, easy to extend.
- The apex page introduces; each product speaks on its own site or repository.
- Stay light, fast, and readable in Indonesian.
- Keep the other “code wizard” brands out of the work entirely.

## Accessibility & Inclusion

The page is public and static. It should be readable without JavaScript, keyboard-reachable, and legible on a phone and a desktop. No product-specific accessibility standard beyond that was stated.
