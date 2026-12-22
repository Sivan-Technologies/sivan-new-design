# Sivan - new website design (React)

The new Sivan marketing site as a Vite + React + TypeScript app, including the
nine policy pages in the same design.

## Run

    npm install
    npm run dev       # dev server
    npm run build     # type-check + production build into dist/
    npm run preview   # serve the production build locally

## Routes

- `/` - main site (hero, partners, people, steps, chats, fees, safety, API, FAQ)
- `/terms`, `/privacy`, `/aml-kyc`, `/risk-disclosure`, `/supported-jurisdictions`,
  `/wrong-network`, `/complaints`, `/data-retention`, `/cookies` - policy pages,
  all sharing `src/legal/LegalLayout.tsx`

## Structure

- `src/components/` - one component per section of the main page. The original
  animation logic (hero ribbon, chat coverflow, falling coins canvas, fee slider)
  is ported faithfully into per-component `useEffect` hooks with full cleanup.
- `src/legal/` - `LegalLayout` plus one small component per policy page.
- `src/assets/` - self-hosted fonts (Syne, Manrope, JetBrains Mono) and images,
  extracted from the original single-file build. The falling-coin sprite sheet
  (`coin-sheet.webp`) holds the 10 supported coins: USDC, USDT, Stellar, Celo,
  Base, Arbitrum, Solana, Starknet, Arc, Ethereum.
- `src/styles.css` - the site stylesheet; policy pages use the `lp-` prefixed
  section at the bottom.

## Deploying

This is a single-page app: configure your host to rewrite all paths to
`/index.html` (on Vercel this is automatic for Vite; on Render/Nginx add a
rewrite rule). Without it, deep links such as `/terms` return 404 on refresh.
