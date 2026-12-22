# Redesigned developer docs (new Sivan design system)

This branch contains the FULL redesigned sivan-developer-docs app
(docs.sivantech.online), restyled to match the sivantech.online design:
ink header, dark Syne heroes with cyan kick pills, white content cards
on mist, gradient accents, ink code panels, rebranded API Console and
Ask Sivan assistant, site footer with the not-a-bank line.

Content, routes and functionality are unchanged from the current docs.

## How to ship it

Copy the contents of this branch over the sivan-developer-docs repo
(replace everything except .git), then commit and push to main there.

```
git clone https://github.com/Sivan-Technologies/sivan-new-design -b docs-new-design docs-redesign
git clone https://github.com/Sivan-Technologies/sivan-developer-docs
cd sivan-developer-docs
git rm -rq .
cp -r ../docs-redesign/. .
rm -rf README-FOR-DEVELOPER.md .git/index.lock
git add -A && git commit -m "Redesign docs to the Sivan website design system" && git push
```

Verify locally first: `npm install && npm run build` (passes clean as of this branch).
