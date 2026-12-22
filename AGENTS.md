## Docs site
- Doc pages live as data in src/lib/docs-content.ts and render through src/routes/$slug.tsx; add a page by adding an entry. Why: one layout, consistent styling.
- Colors follow the Sivan Glacial tokens in src/styles.css (dark default, `sivan-theme` localStorage key). Why: brand spec v2.0.
- Search and section outlines derive from the documentation data, and request language variants preserve documented URLs, headers and payloads without issuing requests; this keeps navigation and examples aligned with the source.
- The /console catalog and inline Open in Console links derive from docs-content.ts through docs-console.ts; endpoint selection and filtering stay in URL search params so deep links restore the same request.
- Strictly NO Lovable dependencies, config, or artifacts (`@lovable.dev/*`, `gpt-engineer`, `.lovable/`, Lovable gateway calls, or Lovable `vite.config.ts` wrappers) may exist on `main` in current or future updates. Cherry-pick changes from `airspexta` cleanly without introducing Lovable code, and keep product docs aligned with Sivan's official Brand Identity v2 and live Sivan backend capabilities.
