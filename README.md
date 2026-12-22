# Sivan Ai Developer Docs

Official developer documentation for the Sivan Ai platform, live at docs.sivantech.online.

Part of the Sivan Technology domain family:

| Domain | Purpose |
|---|---|
| [sivantech.online](https://sivantech.online) | Company site |
| [app.sivantech.online](https://app.sivantech.online) | Web payment app |
| [partners.sivantech.online](https://partners.sivantech.online) | Partner portal |
| [agent.sivantech.online](https://agent.sivantech.online) | Agent hub |
| [docs.sivantech.online](https://docs.sivantech.online) | Developer docs (this repo) |

## Stack

- TanStack Start + React, Vite, Nitro (Cloudflare Workers), Tailwind CSS v4
- Doc pages live as data in `src/lib/docs-content.ts` and render through `src/routes/$slug.tsx`
- Styling follows the Sivan Glacial brand tokens in `src/styles.css` (dark default)

## Development

Requires Node.js.

```sh
git clone https://github.com/Sivan-Technologies/sivan-developer-docs.git
cd sivan-developer-docs
npm i
npm run dev
```

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run test` | Run tests |
| `npm run lint` | Lint |

## Support

Developer onboarding and support: support@sivantech.online

© Sivan Technology. All rights reserved.
