# first-use in the Neorgon repos

Read this only when working in the Neorgon monorepo or one of its `*-site` repos.

## What already exists

- **States Kit**, `./packages/neorgon-ui/states/` in the monorepo: `createStatus()` for loading,
  failed and empty, `.neo-sample` for the sample label, `.neo-basis` for how a result was made.
  `./packages/neorgon-ui/sync-states.sh --to <site>` adopts it. Fix a kit in `packages/`, never in
  a site's copy.
- **The page outline and the six first-use rules**: `./_template/PATTERNS.md`. New sites start
  with the outline in `./_template/app/index.html`.
- **The house voice**: `./VOICE.md`. No em dashes, and the interface does not narrate itself, so
  a finding is rarely fixed by adding a paragraph.

## The way in

- A tool's card is in the hub repo's `index.html`. Its description is copied to the category page
  by `./tools/build-categories.py`: run it after any card edit.
- `data-keywords` on the card carries the words its copy does not. `SYNONYMS` in the hub's
  `./js/search-match.js` carries ideas shared by several tools, Spanish included.
- A phone app's status comes from `data/apps.json` in the apps site. The build script fails when
  the hub disagrees.

## Models worth copying

| For | Look at |
|---|---|
| A labelled load | Parley, Releve, Aficion |
| A sample with a way out | Reparto's banner, Overworld's invented account, Rama's line above the chart |
| Synthetic numbers | Releve: the label, the counterfactual and what is excluded, beside the figures |
| Unknown is not clear | Radar's `./js/posture.js` and its test |
| Unrated is not average | Vibe Check: no total until all of it is rated |

## What a live page hides

- GitHub Pages does not serve `.md`. A published example needs another extension.
- A Worker or an outside feed can be dead for months behind an empty list. Read what the source
  returns today, not only what the code does with it.
- Kits, base styles and the logo load from `cdn.neorgon.org`. Block it once.
