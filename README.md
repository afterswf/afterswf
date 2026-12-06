AfterSWF
========

AfterSWF is [Mesmotronic](https://mesmotronic.com)'s drop-in replacement for Adobe Flash Player and SWFObject
for modern browsers, based on [AwayFL](https://github.com/awayfl) and [AwayJS](https://github.com/awayjs).
To use it, see [`@afterswf/embed`](./packages/embed#readme) or, with React,
[`@afterswf/react`](./packages/react#readme).

This repo holds all of its packages:

| Package | | Fork of |
|---|---|---|
| [`@afterswf/embed`](./packages/embed) | The player, as a drop-in replacement for SWFObject and Flash `<object>`/`<embed>` markup | [awayfl/awayfl-embed](https://github.com/awayfl/awayfl-embed) |
| [`@afterswf/react`](./packages/react) | A React component for the player | |
| [`@afterswf/avm1`](./packages/avm1) | ActionScript 1 & 2 virtual machine | [awayfl/avm1](https://github.com/awayfl/avm1) |
| [`@afterswf/avm2`](./packages/avm2) | ActionScript 3 virtual machine | [awayfl/avm2](https://github.com/awayfl/avm2) |
| [`@afterswf/playerglobal`](./packages/playerglobal) | Flash Player's AS3 classes | [awayfl/playerglobal](https://github.com/awayfl/playerglobal) |
| [`@afterswf/swf-loader`](./packages/swf-loader) | SWF parser and stage | [awayfl/swf-loader](https://github.com/awayfl/swf-loader) |
| [`@afterswf/scene`](./packages/scene) | Display list | [awayjs/scene](https://github.com/awayjs/scene) |
| [`@afterswf/graphics`](./packages/graphics) | Vector graphics | [awayjs/graphics](https://github.com/awayjs/graphics) |
| [`@afterswf/renderer`](./packages/renderer) | WebGL renderer | [awayjs/renderer](https://github.com/awayjs/renderer) |

## Developing

It's a [pnpm](https://pnpm.io) workspace (pnpm 12, which `packageManager` selects):

```sh
pnpm install      # links the packages and builds the forks
pnpm build        # builds every package, in dependency order
pnpm typecheck    # after a build
```

[AGENTS.md](./AGENTS.md) explains how the packages fit together, where they came from and how to pull in
upstream changes, and [RELEASING.md](./RELEASING.md) how to publish them.

## Licence

Each package keeps its original licence: Apache 2.0 for the AwayFL and AwayJS forks, and MIT for embed and
react. See the `LICENSE` file in each package's folder.
