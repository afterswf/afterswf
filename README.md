# AfterSWF

AfterSWF is [Mesmotronic](https://mesmotronic.com)'s drop-in replacement for Adobe Flash Player and SWFObject for modern browsers, that extends and enhances [AwayFL](https://github.com/awayfl) and [AwayJS](https://github.com/awayjs), adding improved interactivity, support for features like AMF Remoting and the ability to ambed SWF objects in React.

To use it, install `@afterswf/afterswf` from npm or copy [`dist/`](./dist), as below. The [player's docs](./packages/embed#readme) cover its SWFObject compatibility, Flash parameters and options, and the [React component's docs](./packages/react#readme) its props.

## Installing

```sh
npm install @afterswf/afterswf
```

```js
import { swfobject } from "@afterswf/afterswf"; // embed.mjs
import { AfterSWF } from "@afterswf/afterswf/react"; // react.mjs
```

Everything you need is in [`dist/`](./dist), which is what the npm package contains, so you can also copy it into your web app or load it from [jsDelivr](https://www.jsdelivr.com) (`https://cdn.jsdelivr.net/npm/@afterswf/afterswf@<version>/dist/embed.js`):

| File                                 |                                                                                                                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `embed.js`                           | A drop-in replacement for SWFObject (`swfobject` and `SWFObject`) that also replaces Flash `<object>` and `<embed>` markup with players                         |
| `embed.mjs`                          | The same as an ES module, exporting `swfobject`, `SWFObject`, `AwayPlayerComponent`, `configure()` and `VERSION`                                                |
| `react.mjs`                          | The [`AfterSWF` React component](./packages/react#readme), which imports `embed.mjs` when it mounts. It imports `react`, so it needs a bundler or an import map |
| `loader.js`, `runtime.js`, `assets/` | The player itself, which `embed.js`, `embed.mjs` and `react.mjs` load when needed (see below)                                                                   |
| `embed.d.mts`, `react.d.mts`         | Types for the ES modules                                                                                                                                        |

Only `react.mjs` imports React, so pages that use `embed.js` or `embed.mjs` never load it.

### Where the player's files load from

The player's files (`loader.js`, `runtime.js` and `assets/`, about 2.9 MB) are loaded from `runtimeBaseUrl`, which defaults to:

- for `embed.js` and `embed.mjs`: the folder they're in, so a copy of `dist/` works as it is (but if a bundler bundles `embed.mjs`, set it, e.g. to jsDelivr's URL below)
- for `react.mjs`: [jsDelivr](https://www.jsdelivr.com)'s copy of this version of `dist/` (`https://cdn.jsdelivr.net/npm/@afterswf/afterswf@<version>/dist/`), as a bundler moves the component away from them

To serve them from your own site instead, copy `dist/` (or just those files) somewhere, e.g. `/afterswf/`, and set `runtimeBaseUrl` to its URL:

```jsx
// React
<AfterSWF src="game.swf" runtimeBaseUrl="/afterswf/" />
```

```js
// embed.mjs, before embedding anything; also needed if a bundler has bundled it
import { configure } from "./afterswf/embed.mjs";
configure({ runtimeBaseUrl: "/afterswf/" });
```

```html
<!-- embed.js, before loading it, if the files aren't next to it -->
<script>
  window.AWAY_EMBED_CFG = { runtimeBaseUrl: "/afterswf/" };
</script>
```

## Usage example

```html
<div id="game"></div>
<script src="afterswf/embed.js"></script>
<script>
  swfobject.embedSWF("game.swf", "game", 550, 400, "9.0.0");
</script>
```

## Developing

This project uses a [pnpm](https://pnpm.io) workspace:

```sh
pnpm install      # links the packages and builds the forks
pnpm build        # builds every package, in dependency order, then dist/
pnpm typecheck    # after a build
```

[AGENTS.md](./AGENTS.md) explains how the packages fit together, where they came from and how to pull in upstream changes, and [RELEASING.md](./RELEASING.md) has additional information about how to publish them.

## Licence

Each package keeps its original licence: Apache 2.0 for the [AwayFL and AwayJS forks](./docs/packages.md), and MIT for embed and react. See the `LICENSE` file in each package's folder.
