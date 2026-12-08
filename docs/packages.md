# Packages

This repo holds the following packages, in `packages/`. The player and the React component are published together as [`@afterswf/afterswf`](../README.md), from the repo's `dist/`, with the forks below bundled into the player. All of them are private, so none is published on its own.

| Package                                             |                                                                                          | Fork of                                                       |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [`packages/embed`](../packages/embed)               | The player, as a drop-in replacement for SWFObject and Flash `<object>`/`<embed>` markup | [awayfl/awayfl-embed](https://github.com/awayfl/awayfl-embed) |
| [`packages/react`](../packages/react)               | A React component for the player                                                         |                                                               |
| [`packages/avm1`](../packages/avm1)                 | ActionScript 1 & 2 virtual machine                                                       | [awayfl/avm1](https://github.com/awayfl/avm1)                 |
| [`packages/avm2`](../packages/avm2)                 | ActionScript 3 virtual machine                                                           | [awayfl/avm2](https://github.com/awayfl/avm2)                 |
| [`packages/playerglobal`](../packages/playerglobal) | Flash Player's AS3 classes                                                               | [awayfl/playerglobal](https://github.com/awayfl/playerglobal) |
| [`packages/swf-loader`](../packages/swf-loader)     | SWF parser and stage                                                                     | [awayfl/swf-loader](https://github.com/awayfl/swf-loader)     |
| [`packages/scene`](../packages/scene)               | Display list                                                                             | [awayjs/scene](https://github.com/awayjs/scene)               |
| [`packages/graphics`](../packages/graphics)         | Vector graphics                                                                          | [awayjs/graphics](https://github.com/awayjs/graphics)         |
| [`packages/renderer`](../packages/renderer)         | WebGL renderer                                                                           | [awayjs/renderer](https://github.com/awayjs/renderer)         |
