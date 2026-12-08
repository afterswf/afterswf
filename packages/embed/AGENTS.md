# Agent notes: packages/embed

Notes on the embed script itself. The repo-wide notes (how the packages link to each other, building,
upstreams, the afterswf fixes, AVM2 facts and testing) are in the root [AGENTS.md](../../AGENTS.md); read
those first.

## What this package is

A bundler/wrapper around the other packages in this repo and the unforked `@awayjs/*` packages. It owns
almost no runtime code itself:

- `src/embed/` → `dist/embed.js` (classic script) and `dist/embed.mjs` (ES module exporting
  `swfobject`/`swfObject`, `SWFObject`, `AwayPlayerComponent` and `configure()`; both also set the globals).
  It runs in the host page. Hand-written types for the module are in `types/index.d.ts`; keep them in step
  with the exports.
  - `index.ts`: exports, globals, and starting the auto-upgrade a tick after DOM ready (so an importing
    module can `configure()` first)
  - `AwayPlayerComponent.ts`: the `<awayfl-player>` custom element; maps Flash params/attributes
    (`flashvars`, `bgcolor`, `scale`, `salign`, `movie`…) onto its config and renders the player in a
    same-origin `srcdoc` iframe
  - `swfobject.ts`: SWFObject 2.x's API (`swfobject`/`swfObject`) and 1.5's `SWFObject` constructor
  - `flashMarkup.ts`: replaces `<object>`/`<embed>` Flash markup with players (static publishing, and a
    MutationObserver for later markup)
- `src/loader/` → `dist/loader.js`: SWF fetch/decompress and the progress UI
- `src/runtime.ts` → `dist/runtime.js` (~2.6 MB): the actual player. It rolls up `@awayfl/avm1`,
  `@awayfl/avm2`, `@awayfl/playerglobal`, `@awayfl/swf-loader` and `@awayjs/*`, and applies `bgcolor`.
  Flashvars travel in the game config (`flashvars`) to avm1's `AVM1Handler` (`_level0` variables) and
  playerglobal's `LoaderInfo.parameters`
- `src/externalInterface.ts`: points swf-loader's `ExternalInterfaceService` at the host page, so
  `ExternalInterface` reaches it synchronously
- `static/` → `dist/assets/` (playerglobal's builtins ABCs, fonts.swf)

Runtime bugs are almost never in this package: they're in the forks in `../`.

## How the forks get into the bundle

- `package.json` keeps the original dependency names (`@awayfl/avm1`, `@awayjs/scene` etc.) as
  `devDependencies` pointing at the workspace packages (`workspace:@afterswf/avm1@^`), so this package and
  every unforked package that imports those names resolve to the forks.
- rollup bundles each fork's `package.json#module` → `dist/index.js` → `dist/lib/**`, so the forks must be
  built first. Changing only a fork's `lib/*.ts` does nothing to this build: run `pnpm build:libs` (or
  `pnpm build:runtime`) from the root.
- `rollup.config.js` `dedupe`s every `@awayfl/*`, `@awayjs/*` and `tslib` import to this package's
  `node_modules`, and `tsconfig.json` `paths` does the same for type-checking, so the bundle can't get
  duplicate copies (which made TS report bogus `IAVMHandler` mismatches between two `@awayjs/scene`s).
- `@awayfl/awayfl-player` used to be a devDependency but was never imported, so it was dropped.

## Building

From the root: `pnpm build` (everything) or `pnpm build:runtime`. In this folder:

```sh
pnpm build                                     # all three bundles + assets (prebuild cleans + copies static/)
pnpm exec rollup -c --bundleConfigAsCjs --runtime   # runtime.js only (~10 s)
```

Gotchas:

- **rollup can linger after writing the bundles** (an open handle somewhere; the process sits at 0% CPU and
  never exits). `pnpm build` passes `--forceExit`; when running rollup directly, the output is complete
  once "created ./dist/runtime.js" is printed: `pkill -f 'rollup -c'` and move on.
- **The toolchain is pinned exactly** (`rollup@4.6.1`, `typescript@5.3.3`, the official
  `@rollup/plugin-typescript`). The original `rollup-plugin-typescript2` is unmaintained and fails under
  current Node/rollup, and caret drift to rollup 4.6x broke the build entirely. Don't "upgrade" casually.
- `dist/` is ignored: the repo's top-level `dist/` is assembled from it (see the root AGENTS.md).
  `releaseLog.js` lists the commits in each bundled workspace package since the last release's tag
  (`@afterswf/afterswf@*`, or `@afterswf/embed@*`/`embed/v*` from when embed was released on its own), which
  go at the top of `dist/HISTORY.txt`, and of `HISTORY.txt` itself only in a release build
  (`npm run build -- --release`, which `pnpm release afterswf` runs).
- The version built in (`VERSION`, `dist/version.mjs`, the console banner) is the root package.json's,
  `@afterswf/afterswf`'s, not this package's own, which is no longer released.
- Builds are reproducible, so keep the date out of the bundles, and keep `strictRequires: true` for the
  commonjs plugin: with its default (`'auto'`), which of core-js-pure's modules got wrapped varied from one
  build to the next.
- The player finds `loader.js`, `runtime.js` and `assets/` from its own URL (`import.meta.url`, which rollup
  compiles to `document.currentScript` for `embed.js`), or `runtimeBaseUrl`. Loaded from esm.sh, the module
  isn't next to them, so `runtimeBaseUrl` must point at a CDN serving the package's files as they are
  (jsDelivr).

## Publishing

This package is private, so it's never published on its own (`prepublishOnly` refuses it). It reaches npm
in the repo's top-level `dist/`, as `@afterswf/afterswf`, which `pnpm release afterswf` rebuilds from a
fresh release build of this package, recording the release in `HISTORY.txt`. See the root
[RELEASING.md](../../RELEASING.md).
