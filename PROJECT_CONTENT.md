# Quick portfolio edits

This prototype replaces the hard-coded project list and handwritten media imports with one structured content file. It does not introduce a server, account, database, or public administration page. Existing GitHub access controls and the existing Netlify deployment stay in place.

## Commands

* `npm run projects -- list` — see every current card, its title, subtitle and media.
* `npm run projects -- update "Mesoworks" patch.json --dry-run` — check a change without writing files; remove `--dry-run` to apply.
* `npm run projects -- add new-project.json --asset ./my-project.webp --dry-run` — check a new card (default insertion at first position); remove `--dry-run` to apply. Set `--at 3` to insert at zero-based position 3. Repeat `--asset` for an optional fallback image.
* `npm run projects -- check` — validate filenames, image existence and format, duplicate titles, tech tags, links and generated imports.
* `npm run projects -- sync` — regenerate imports if you edit the JSON directly.
* `npm run projects:test` — test the editing tool; `CI=true npm test -- --watchAll=false` and `npm run build` test the site.

For a text-only change, the input patch can be:
```json
{"description":"A concise new card description."}
```

For a new card:
```json
{
  "title":"Example Project",
  "subtitle":"Website",
  "description":"A responsive website featuring a clean, accessible design.",
  "mainMedia":"my-project.webp",
  "githubLink":"",
  "liveDemoLink":"https://example.com/",
  "technologies":["React","CSS"]
}
```

Optional fields are `backupMedia` (when mainMedia is WebP), `mediaPositionX`, `mediaPositionY`, and `mediaBackgroundColor`. Use a clean, reasonably sized WebP screenshot. File names must match the image supplied; an existing file with different bytes is not silently overwritten. Use a unique filename instead.

The tool anchors media paths inside the project's slideshow folder, checks headers against file types, validates metadata and writes imports automatically. It warns about long descriptions (aim for 120 characters or fewer), but actual responsive overflow still needs a browser check. The prebuild step fails if the generated data is stale. One original legacy exception: the existing `spe.png` fallback is blank in the repository, which the validator reports without altering it. Replace the fallback with a genuine PNG if that compatibility is needed. No install, payment, service, API token, public editor or password is added.

After the build and visual preview, review the Git diff and use the established controlled GitHub/Netlify deploy workflow. This keeps history and a rollback path. The tool does **not** commit or deploy automatically. Start with project cards; when other text gets changed frequently, add a similar small structured content file for those sections rather than a full CMS.
