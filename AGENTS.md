# Agent notes: AfterSWF monorepo

AfterSWF is [Mesmotronic](https://mesmotronic.com)'s Flash player for modern browsers: a drop-in replacement for
Adobe Flash Player and SWFObject, built on forks of [AwayFL](https://github.com/awayfl) and
[AwayJS](https://github.com/awayjs). Until December 2026 each package lived in its own repo under
[github.com/afterswf](https://github.com/afterswf); they were consolidated here with their full histories.

`packages/embed/AGENTS.md` has notes on the embed script itself (its source layout, build gotchas and
publishing).

## Layout and upstreams

| Folder | npm package | Imported as | Upstream (branch) | Synced to upstream commit | Former repo |
|---|---|---|---|---|---|
| `packages/renderer` | `@afterswf/renderer` | `@awayjs/renderer` | [awayjs/renderer](https://github.com/awayjs/renderer) (`dev`) | `f59d90108d8d3e417629d2531925f7691f993ba7` (2026-12-03) | [afterswf/renderer](https://github.com/afterswf/renderer) |
| `packages/graphics` | `@afterswf/graphics` | `@awayjs/graphics` | [awayjs/graphics](https://github.com/awayjs/graphics) (`dev`) | `2d52fde00fddfd9595dfb88bfa189fed74b45c60` (2026-12-03) | [afterswf/graphics](https://github.com/afterswf/graphics) |
| `packages/scene` | `@afterswf/scene` | `@awayjs/scene` | [awayjs/scene](https://github.com/awayjs/scene) (`dev`) | `91d4c69dd7e6cd9406d41fddfe2c4c16966a9374` (2026-12-03) | [afterswf/scene](https://github.com/afterswf/scene) |
| `packages/swf-loader` | `@afterswf/swf-loader` | `@awayfl/swf-loader` | [awayfl/swf-loader](https://github.com/awayfl/swf-loader) (`dev`) | `6307095ed23ee329d9875be42435a29fb927f56c` (2026-12-03) | [afterswf/swf-loader](https://github.com/afterswf/swf-loader) |
| `packages/avm1` | `@afterswf/avm1` | `@awayfl/avm1` | [awayfl/avm1](https://github.com/awayfl/avm1) (`dev`) | `e018bf6c8d6255a9e76ab70a698dbefb94b5b477` (2026-12-03) | [afterswf/avm1](https://github.com/afterswf/avm1) |
| `packages/avm2` | `@afterswf/avm2` | `@awayfl/avm2` | [awayfl/avm2](https://github.com/awayfl/avm2) (`dev`) | `46273692d2cefbec29efd3f77ac3fda6f56468fb` (2026-12-03) | [afterswf/avm2](https://github.com/afterswf/avm2) |
| `packages/playerglobal` | `@afterswf/playerglobal` | `@awayfl/playerglobal` | [awayfl/playerglobal](https://github.com/awayfl/playerglobal) (`dev`) | `e8061598776083cb64f1af655def5ddd0d270b60` (2026-12-03) | [afterswf/playerglobal](https://github.com/afterswf/playerglobal) |
| `packages/embed` | `@afterswf/embed` | | [awayfl/awayfl-embed](https://github.com/awayfl/awayfl-embed) (`master`) | `afeb360cded781630270bc0b0ae171e5a3d715d3` (2026-10-08) | [afterswf/embed](https://github.com/afterswf/embed) |
| `packages/react` | `@afterswf/react` | | none: written for AfterSWF | | [afterswf/react](https://github.com/afterswf/react) |

The forks track upstream's `dev` branch, where AwayFL and AwayJS work happens (`master` is far behind).
awayfl-embed's own `dev` and `fancy2209-fixes` branches are from 2023 and were never merged into its
`master`, so they aren't in here either.

Not forked, and installed from npm: `@awayjs/core`, `@awayjs/stage`, `@awayjs/view` and `@awayjs/materials`
([awayjs](https://github.com/awayjs) repos of the same names). Upstream's November 2026 "Refactor
ContainerNode to be independent of View" spans view and the forks, so the merged code needs
`@awayjs/view` 0.6.91 or later (the lockfile has 0.6.97), although the peer ranges still say `^0.6.0`, as
upstream's do. If a fix needs one of these packages changed, fork it into `packages/` the same way (see
"Adding a package" below).

## How the packages point at each other

The packages keep importing upstream's names (`@awayjs/scene`, `@awayfl/swf-loader` and so on), so
unforked packages that import those names get the forks too. Each package.json points the names at the
workspace packages with pnpm aliases:

- `devDependencies`: `"@awayjs/scene": "workspace:@afterswf/scene@^"`. pnpm links `packages/scene`, and
  publishing turns this into `"npm:@afterswf/scene@^<current version>"`.
- `peerDependencies`: `"@awayjs/scene": "workspace:@afterswf/scene@^0.13.332"`, published as
  `"npm:@afterswf/scene@^0.13.332"`. The minimum is explicit, because pnpm publishes `@^` here as `@*`.
  pnpm 11 mangles these specs when publishing, so `packageManager` pins pnpm 12.
- embed bundles everything, so it only has `devDependencies`. react uses `"@afterswf/embed": "workspace:^"`.

Rules:

- **Never depend on upstream's copies** of the forked packages (`@awayjs/renderer`, `@awayjs/graphics`,
  `@awayjs/scene`, `@awayfl/*`). Every reference to those names goes through a `workspace:@afterswf/...`
  alias, in both `peerDependencies` and `devDependencies`. A plain range such as `"@awayfl/swf-loader":
  "^0.4.0"` silently installs upstream's package from npm: that's how avm1, avm2, playerglobal and embed
  still used upstream's swf-loader until the consolidation. Check with
  `ls node_modules/.pnpm | grep -E '^@(awayjs\+(renderer|graphics|scene)|awayfl\+|afterswf\+)'`,
  which should print nothing.
- If a package imports a forked package, list it in `peerDependencies` as well as `devDependencies`.
- Keep the build order acyclic: renderer, graphics, scene, swf-loader, avm2 and avm1, playerglobal, embed,
  react. `pnpm -r` runs scripts in that order. avm1 and avm2 export `const enum`s, which only inline
  correctly once the dependency's `dist/*.d.ts` exists.

## Building and checking

```sh
pnpm install          # links everything; each fork's prepare script runs tsc:build, in dependency order
pnpm build            # every package's own dist/ (and the forks' UMD bundle/), then the top-level dist/
pnpm build:libs       # only the forks' dist/ (tsc)
pnpm build:runtime    # the forks' dist/, then only embed's dist/runtime.js and the top-level dist/ (quicker)
pnpm dist             # only the top-level dist/, from embed's and react's dist/
pnpm typecheck        # tsc --noEmit in every package; run after a build, as it reads the dist/*.d.ts
pnpm release          # what's changed since each package's last release (see RELEASING.md)
```

- The forks' `tsc:build` is `tsc || exit 0`, so a build never fails on type errors and hides them. Use
  `pnpm typecheck`, which was clean (no errors) after the consolidation; keep it that way.
- embed's rollup bundles each fork's `dist/` (its `package.json#module`), not `lib/`. After editing a
  fork's `lib/**/*.ts`, rebuild its `dist/` (`pnpm build:libs`, or `pnpm --filter @afterswf/scene watch`)
  before rebuilding embed.
- **Build output**: each package's own (`packages/*/dist/`, the forks' `bundle/`) is ignored, and npm packs
  it from the build. The top-level `dist/` is committed: `scripts/build-dist.mjs` assembles it from embed's
  and react's `dist/`, with just what a page needs (`embed.js`, `embed.mjs`, `react.mjs`, `loader.js`,
  `runtime.js`, `assets/` and `.d.mts` types; no source maps). `react.mjs` is react's `index.js` bundled
  with `@afterswf/embed` imported as `./embed.mjs`, and with its default `runtimeBaseUrl` its own folder
  instead of jsDelivr (it swaps out `packages/react/src/runtimeBaseUrl.ts`), so non-React pages never load
  React. `pnpm release embed` (or `react`) rebuilds and commits `dist/`; between releases, a build that
  changes it leaves it modified, so commit it with the next release or `git checkout -- dist`.
- **Builds are reproducible**: rebuilding unchanged code gives byte-identical files, so a modified `dist/`
  means the code changed. Keep it that way: nothing date- or machine-dependent in the bundles (the
  runtime's console banner had a build date, now dropped), and embed's commonjs plugin uses
  `strictRequires: true`, as the default `'auto'` races, wrapping core-js-pure's modules differently from
  one build to the next. Embed's `HISTORY.txt` only gets an entry from a release build (its `version`
  script runs `npm run build -- --release`); `dist/HISTORY.txt` and `VERSIONS.txt` (which has a build
  date) are only in the npm package.
- The packages' scripts still say `npm run ...`, as upstream's do (to keep upstream merges simple). They work
  under pnpm; npm warns about the unknown `manage-package-manager-versions` config, which is harmless.
- No CI is set up.

## Releasing

See [RELEASING.md](./RELEASING.md). In short, `pnpm release <package> ...` bumps the version if it's
already on npm, commits and tags `<name>@<version>` (e.g. `@afterswf/scene@0.13.333`) and publishes, in
dependency order; then `git push --follow-tags`. Never `npm publish`: it would ship the `workspace:`
specs as they are, and `prepublishOnly` refuses it.

## History and tags

- Each package's history was rewritten into `packages/<name>/` with
  [git-filter-repo](https://github.com/newren/git-filter-repo) and merged in ("Import afterswf/<name> into
  packages/<name>"), so `git log` and `git blame` on a file go back to its first upstream commit. Commit IDs
  changed in the process, including upstream's: commits here have different IDs from the same commits in
  awayfl/awayjs and the former afterswf repos.
- Tags from those repos were imported with a `<folder>/` prefix (`scene/v0.13.326`). They mark
  upstream's releases and the old afterswf releases alike. New releases are tagged `<name>@<version>`
  (`@afterswf/scene@0.13.333`).
- The former repos' `dev` and `fix/*`/`feat/*` branches had all been merged into `main` already, so only
  `main` was imported.
- Before the import, each fork's `main` was brought up to date with upstream (the table above), resolving
  conflicts as RELEASING.md says: our package names, the higher version, upstream's `preversion` script but
  not its `postversion` (which pushed and published). Two of our fixes then clashed with upstream's
  ContainerNode refactor and were fixed here: avm1 had two `updateGraphics()` methods, and scene's Tab focus
  used `PickGroup.getInstance()`, which @awayjs/view removed (it now uses the root picker's `pickPool`).

## Pulling in upstream changes

Because the commit IDs differ, `git merge` can't find a common ancestor with upstream. Apply upstream's
changes since the commit in the table as a diff instead. The blobs are the same, so `git apply -3` does a
real 3-way merge, and it gives the same result as merging would (checked by replaying the renderer sync).

The upstream remotes are `upstream-<folder>`, fetching only the branch in the table and no tags. In a fresh
clone, add them:

```sh
git remote add upstream-scene https://github.com/awayjs/scene.git
git config remote.upstream-scene.fetch '+refs/heads/dev:refs/remotes/upstream-scene/dev'
git config remote.upstream-scene.tagOpt --no-tags
```

Then, for each package:

```sh
git fetch upstream-scene
SYNCED=91d4c69dd7e6cd9406d41fddfe2c4c16966a9374     # "Synced to" in the table above
git log --oneline --no-merges $SYNCED..upstream-scene/dev # what's new
git diff $SYNCED upstream-scene/dev | git apply -3 --directory=packages/scene
```

- Resolve conflicts keeping our fixes (listed below). In `package.json` keep our `name`, the
  `workspace:` specs and our scripts, and take the higher `version`; take upstream's version string in
  `index.ts` too.
- Commit with the upstream range in the message (e.g. "Merge awayjs/scene dev up to 1a2b3c4d" followed by
  the `git log --oneline` output), and update "Synced to" in the table in the same commit.
- To keep upstream's commits separately, with their authors, use
  `git format-patch --stdout $SYNCED..upstream-scene/dev | git am -3 --directory=packages/scene` instead,
  resolving each conflict and running `git am --continue`. Every upstream version bump then conflicts in
  `package.json`, so it's slower.
- Upstream's version-bump commits ("0.13.332", "update version number in index.ts", "fixed by eslint") are
  noise; their changes come along with the diff.
- Then `pnpm install && pnpm build && pnpm typecheck`, and test (see below). Cross-package refactors upstream
  often need several packages synced together, and sometimes a newer unforked `@awayjs/*` package
  (`pnpm update -r @awayjs/view`).

Contributing back: upstream PRs were opened from the former repos on 2026-07-10 (`awayfl/playerglobal`
#25 from `feat/amf-remoting-and-runtime-fixes`, `awayfl/avm2` #13 from
`fix/proxy-public-mangled-trap-overrides`, `awayjs/graphics` #12 from `fix/stroke-joints-triangle-tessellation`).
To offer a fix from here, make the same change on a branch of a fork of the upstream repo, e.g. with
`git format-patch --relative=packages/scene` and `git am` there.

## Adding a package

To fork another AwayFL or AwayJS package (e.g. `@awayjs/view`):

1. Clone it, and rewrite its history into place:
   `git filter-repo --to-subdirectory-filter packages/view --tag-rename ':view/'`.
2. Merge it in with `git merge --allow-unrelated-histories`, and add it to the table above (with the
   upstream commit you started from).
3. Rename it `@afterswf/<name>`, and set its `repository`, `bugs`, `homepage`, scripts and
   `prepublishOnly` like the other forks'.
4. Point every package that uses it (its upstream name, in `peerDependencies` and `devDependencies`) at
   `workspace:@afterswf/<name>@...`, including embed. Delete its old lockfile and run `pnpm install`.

## The afterswf fixes

These are what to keep when merging upstream, and what a regression would break. User-facing summaries
are in [packages/embed/README.md](./packages/embed/README.md).

- **avm1**: FlashVars and the SWF URL's query string become `_level0` variables before any ActionScript
  runs (so `#initclip` code sees them); AS2 `ExternalInterface` goes through swf-loader's
  `ExternalInterfaceService` like AS3's, converting values both ways. SWFs loaded with `loadMovie` get their
  own `AVM1SceneGraphFactory` (symbol IDs are per SWF, so a shared one gave a loaded SWF the main SWF's
  symbols); `setNewTextFormat` merges like `setTextFormat`; `Mouse.onMouseWheel` is broadcast.
- **scene** (input): Tab/Shift+Tab move focus between tab-enabled objects via `TabPicker` (keyboard focus
  selects a field's text); wheel events use the standard `wheel` event, reach the stage like mouse moves,
  and carry Flash's `delta` (whole lines, 3 a notch, positive up).
- **scene** (text): `htmlText` entities are decoded once, after parsing (`&amp;`, `&lt;`, `&gt;`,
  `&quot;`, `&apos;`, `&#38;`, `&#x20AC;`), and a bare `&` is shown as itself. node-html-parser 1.4.9's
  `text` is the raw text, so previously only `&gt;` was decoded and "A & B" showed as "A &amp; B".
- **playerglobal**: `lineStyle` maps AS3's caps/joints strings to `@awayjs/graphics`' numeric
  `CapsStyle`/`JointStyle` (they were passed through as strings, so every AS3 thick stroke got bevel joints
  and no caps), defaulting to Flash's round caps and joints, and clamps `miterLimit` to [1, 255];
  `readGraphicsData` maps them back. `LoaderInfo.parameters` (URL query string + config `flashvars`);
  `ExternalInterface` callbacks return JS values, not JS source strings, and strings are escaped safely for
  `call()`; Flash Remoting (AMF over HTTP) in `NetConnection`/`Responder`; `MouseCursorData` linked;
  aggregated `EventDispatcher` reports `_t` as `currentTarget` (GreenSock fix); `removeChild` warns instead
  of throwing #2025 (ticker-killer fix); `Graphics.lineStyle` clamps alpha to [0, 1] like Flash
  (`beginFill` already clamped, strokes didn't; see renderer for why alphas above 1 matter);
  `tabEnabled`/`tabIndex` pass through to the adaptee (they were stubs). `FileReference` casts file
  extensions to `` `.${string}` `` for current `@types/wicg-file-system-access`.
- **graphics**: thick strokes are tessellated to triangles (the orphaned `getTriangleElements`) so
  `lineStyle` joints and caps apply; the default LineElements path can't form joints (per-segment quads).
- **avm2**: Proxy trap dispatch falls back to public-mangled (`$Bg…`) subclass overrides, preserving the
  receiver.
- **renderer**: `ShaderBase` clamps (`sat`) each channel after the colour transform, as Flash does. Without
  it, premultiplying alpha multiplied RGB by any alpha above 1: the Music Machine's deployed SWF (older than
  its source) has `Line.draw(..., alpha:Number = 100)`, so its chart labels came out cyan (`#00A0C6` × 100)
  and white (`#F0037F` × 100, invisible).
- **swf-loader**: no fixes yet; it was only renamed and wired in.
- **All forks**: renamed `@afterswf/*`, peer/dev dependencies point at each other, `prepare` builds
  `dist/` (so linked installs work), UMD bundles keep every `@awayjs`/`@awayfl` package external
  (playerglobal's didn't for scene, which broke its build), no `postversion` push/publish, and a README
  section explaining the fork.

Known gaps:

- **Stage alignment** (`salign`, `Stage.align`) does nothing: swf-loader's `AVMStage.resizeStageInternal`
  always centres a scaled stage, `noScale` is always top-left, and `exactFit` crops like `noBorder`. It logs
  "Stage: only implemented StageAlign is TOP_LEFT" on every resize, as avm1 sets `align = 'T'`. Fix it in
  swf-loader; don't silence it from avm1, as AS1/2's default should be centred (`''`).
- **Password fields** show their text: scene's `TextField.displayAsPassword` is stored but never used.
- **Mouse wheel** over the player also scrolls a scrollable page; Flash usually stopped that. Only prevent
  it for SWFs that listen for the wheel.

## AVM2 and playerglobal facts that will bite you

- **Never `new NativeClass()` for objects that compiled AS3 will touch or that need VM machinery.** Raw
  instances lack runtime traits (compiled property/method access fails with cryptic `getTraitMultiname`
  errors) and miss `instanceNatives` mixins (`new ByteArray()` throws `_resetViews is not a function`: its
  buffer methods live on `DataBuffer.prototype`, merged only onto the VM-linked prototype). Construct via
  `sec.application.getClass(Multiname.FromFQNString(fqn, 0)).axConstruct([...])` and set `.sec` on
  ByteArrays (the `SharedObject` idiom).
- **Native methods receive AS3 arguments flat**: `...rest` collection only happens for compiled AS3
  methods. Grab extras from `arguments`.
- `sec.flash.*` (the SecurityDomain map) is incomplete, e.g. there's no `events.NetStatusEvent`. Don't
  assume a class is there; check `packages/avm2/lib/SecurityDomain.ts`.
- Public-namespace mangling is `$Bg<name>`; namespaced traits hash the URI (e.g. flash_proxy →
  `$G_v0hLC<name>`). ABC interning can put subclass overrides on the public mangling, which caused the
  Proxy fix.
- `(a || b)(args)` **loses `this`**. A receiver-dropping bug like this cost hours; use `.call(this, …)`
  when dispatching looked-up methods.
- Exceptions inside Timer-driven AS3 (including anything started via `setTimeout`, i.e. most apps'
  `init()`s) are swallowed by an empty `catch {}` in playerglobal's Timer tick: a stalled app with a clean
  console usually means a swallowed throw. Instrument that catch when hunting.
- Flash clamps alpha parameters to [0, 1], and colour transform results per channel; content can still
  pass alphas above 1 (0–100 percentages from AS2-era habits). Anywhere such a value reaches rendering
  unclamped, colours come out wrong (see the renderer fix).
- Runtime-drawn strokes only get joint/cap styles via the triangle tessellation route (see the graphics
  fix); GPU LineElements are per-segment quads and can't form joints.
- Quick instrumentation: patch the built `dist/runtime.js` text directly (a Python string replace) to add
  `console.warn`s; the next build overwrites it, or `git checkout -- dist`. Patching a copy of `dist/`
  served elsewhere avoids touching the repo at all.

## Testing

There are no automated tests. Test in a browser, headless with Playwright
(`npm i playwright` somewhere outside the repo, `chromium.launch({ args: ['--enable-unsafe-swiftshader'] })`).
The player renders in a same-origin `srcdoc` iframe, so init scripts and `page.frames()` reach it.

- **Comparing builds**: serve a folder with the SWFs and a page that loads `<build>/embed.js` and calls
  `swfObject.embedSWF(...)`, with the new `dist/` and a known-good one (e.g. from
  `npm pack @afterswf/embed`, or `git show <tag>:dist/...`; at tags from before the monorepo, such as
  `embed/v0.1.5`, it's `packages/embed/dist/`) side by side, and compare
  console output and screenshots. `packages/embed/example/` has a minimal page and SWF. Animated content
  differs between screenshots by timing alone.
- **Reference app**: The Music Machine (AS3/Flex-era, Proxy-based AMF service layer → Zend_Amf on PHP 8.5)
  lives at `/Users/neil/Projects/imp1154-esp-music-machine-v2/www/4` and embeds via
  `swfObject.embedSWF`. Its `afterswf` folder is a symlink to an embed `dist/` (tracked in that repo; it
  pointed at the former `/Users/neil/Projects/afterswf/embed/dist` checkout, and should now point at
  `dist/` here). Serve with `php -S 127.0.0.1:8080` from that folder (needs the local `mysql`
  docker container running).

```js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.context().addInitScript(() => { self.__AWAYFL_AMF_DEBUG = true; });
  p.on('console', m => console.log(m.type(), m.text().slice(0, 200)));
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('http://localhost:8080/');
  await p.waitForTimeout(9000);              // app boots to login screen
  await p.mouse.click(805, 128); await p.keyboard.type('user');   // username field
  await p.mouse.click(805, 159); await p.keyboard.type('pass');   // password field
  await p.mouse.click(760, 252);             // submit → authUser AMF call
  await p.waitForTimeout(2500);
  await p.screenshot({ path: 'state.png' }); // wrong creds ⇒ red "Login Error"
  await b.close();
})();
```

A healthy boot makes 6 AMF calls (`getChannelList`, `getGenreList`, `getProductTypeList`, `getRegionList`,
`getFirstDayOfOccWeek`, `authToken`), each answered `onResult`, then `NetConnection.Connect.Success`. Wire
bytes are in `window.__awayflAMF.lastRequest`/`.lastResponse` in the iframe.

Chart test (needs a valid login: a local dev user exists; ask Neil or check the local `users` table): after
login you land on Search. Click the Artist field (~240,128), type `muse`, click Search (~365,128), click the
first result (~568,154), then "Weekly sales spot analysis" (~937,188). Check that the line colours match the
axis label colours (left `#00A0C6`, right `#F0037F`), that the corners of the polylines are sharp miters (no
notches), and that the soft-pink Mkt Trend stays soft (its 0.15 alpha is by design).
