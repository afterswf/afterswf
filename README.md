# AfterSWF

AfterSWF is [Mesmotronic](https://mesmotronic.com)'s drop-in replacement for Adobe Flash Player and SWFObject for modern browsers, that extends and enhances [AwayFL](https://github.com/awayfl) and [AwayJS](https://github.com/awayjs), adding improved interactivity, support for features like AMF Remoting and the ability to ambed SWF objects in React.

To use it, see [`@afterswf/embed`](./packages/embed#readme) or, with React, [`@afterswf/react`](./packages/react#readme).

## Installing

Everything you need is in [`dist/`](./dist), you just need to copy or `import` it into your web app:

| File                                 |                                                                                                                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `embed.js`                           | A drop-in replacement for SWFObject (`swfobject` and `SWFObject`) that also replaces Flash `<object>` and `<embed>` markup with players                         |
| `embed.mjs`                          | The same as an ES module, exporting `swfobject`, `SWFObject`, `AwayPlayerComponent`, `configure()` and `VERSION`                                                |
| `react.mjs`                          | The [`AfterSWF` React component](./packages/react#readme), which imports `embed.mjs` when it mounts. It imports `react`, so it needs a bundler or an import map |
| `loader.js`, `runtime.js`, `assets/` | The player, which loads them from the folder `embed.js` or `embed.mjs` is in                                                                                    |
| `embed.d.mts`, `react.d.mts`         | Types for the ES modules                                                                                                                                        |

If a bundler bundles `embed.mjs` or `react.mjs`, they can't find the player's files, so serve `dist/` as-is and set `runtimeBaseUrl` to its URL (with `configure()` or the component's prop), or use the npm packages.

Only `react.mjs` imports React, so pages that use `embed.js` or `embed.mjs` never load it.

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
