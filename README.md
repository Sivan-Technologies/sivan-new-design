# Sivan — new website design

Single-file static build of the new Sivan marketing site. Fully self-contained:
all CSS, JavaScript and images are inlined in `index.html`. No build step.

## Deploy

Netlify: drag-and-drop this folder (or connect the repo). `_headers` ships the
HTTP headers.

> Note: `_headers` currently sets `X-Robots-Tag: noindex, nofollow` — correct
> for previews. Remove that line for the production launch, or search engines
> will ignore the site.

## Editing

Everything lives in `index.html`. The falling-coin animation in the
"Where your money actually sits" section uses a 10-frame sprite sheet
(USDC, USDT, Stellar, Celo, Base, Arbitrum, Solana, Starknet, Arc, Ethereum)
embedded as base64 near `sheet.src`.
