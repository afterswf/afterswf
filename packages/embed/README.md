AfterSWF
========

AfterSWF is [Mesmotronic](https://mesmotronic.com)'s fork of [AwayFL](https://github.com/awayfl/awayfl-embed),
the open-source Flash player for the browser. It adds the following functionality to enable it to render more advanced AS3 content and make it a
better drop-in replacement for the original SWFObject.

### A better drop-in replacement for SWFObject

| Feature | What you get |
|---|---|
| SWFObject 2.x | `swfobject` (and `swfObject`) supports `embedSWF`, `registerObject`, `createSWF`, `removeSWF`, `getObjectById`, `hasFlashPlayerVersion`, `getFlashPlayerVersion` (which reports Flash Player 32), `addDomLoadEvent`, `addLoadEvent` and `getQueryParamValue`, with SWFObject's callback behaviour |
| SWFObject 1.5 | `new SWFObject(swf, id, width, height, version, bgcolor)`, with `addParam`, `addVariable` and `write` |
| Hard-coded embeds | Flash `<object>` and `<embed>` markup is replaced with players, including markup added after the page has loaded |
| Flash parameters | `flashvars`, `bgcolor` and `scale` work as in Flash, except that `exactFit` crops like `noBorder`; others, such as `salign` and `wmode`, are accepted and ignored. Attributes such as `id`, `class` and `name` are kept |
| ExternalInterface | `ExternalInterface.call()` in AS2 and AS3 runs in the page, and functions added with `addCallback()` become methods of the player element, with their return values |
| Load errors | Errors loading a SWF fire the player element's `error` event |
| Loading screen | A plain loading bar in the page's text colour on a transparent background, instead of the AwayFL splash. Once loaded, the stage colour fills any space around the stage, as in Flash. Set `progress` to `false` to hide the bar, or `splash` to an image URL to show one |

### More advanced AS3 content

| Feature | What you get | Package |
|---|---|---|
| Flash Remoting | `NetConnection.connect()` and `call()` work with HTTP(S) AMF gateways such as Zend_Amf and AMFPHP. Set `self.__AWAYFL_AMF_DEBUG = true` to log the traffic | [playerglobal](https://github.com/afterswf/afterswf/tree/main/packages/playerglobal) |
| FlashVars | Available as `loaderInfo.parameters` in AS3 and as `_root` variables in AS1/2, along with any query string parameters in the SWF's URL | [playerglobal](https://github.com/afterswf/afterswf/tree/main/packages/playerglobal), [avm1](https://github.com/afterswf/afterswf/tree/main/packages/avm1) |
| `flash.utils.Proxy` | Subclasses' `flash_proxy` overrides are found, so dynamic property access works instead of throwing errors #2088–#2096 | [avm2](https://github.com/afterswf/afterswf/tree/main/packages/avm2) |
| Lines | Miter, bevel and round joints and square and round caps render as in Flash, without notches at the corners, and `lineStyle` alpha is limited to 0–1 | [graphics](https://github.com/afterswf/afterswf/tree/main/packages/graphics), [playerglobal](https://github.com/afterswf/afterswf/tree/main/packages/playerglobal) |
| Colour transforms | Colours are clamped as in Flash, so an alpha above 1 no longer distorts them | [renderer](https://github.com/afterswf/afterswf/tree/main/packages/renderer) |
| HTML text | Entities such as `&amp;`, `&lt;` and `&#163;` in `htmlText` display as in Flash | [scene](https://github.com/afterswf/afterswf/tree/main/packages/scene) |
| Event targets | Events from an aggregated `EventDispatcher` report the right `currentTarget`, which GreenSock relies on | [playerglobal](https://github.com/afterswf/afterswf/tree/main/packages/playerglobal) |
| Mouse cursors | `flash.ui.MouseCursorData` is available, so `Mouse.registerCursor` works | [playerglobal](https://github.com/afterswf/afterswf/tree/main/packages/playerglobal) |
| Removing children | `removeChild` no longer throws error #2025 for children that have already been detached internally, which could stop playback | [playerglobal](https://github.com/afterswf/afterswf/tree/main/packages/playerglobal) |
| AS1/2 | SWFs loaded with `loadMovie` use their own symbols, `setNewTextFormat` only changes the properties that are set, and the drawing API no longer throws errors | [avm1](https://github.com/afterswf/afterswf/tree/main/packages/avm1) |

### Using it as a module

It's published to npm as part of [`@afterswf/afterswf`](https://github.com/afterswf/afterswf#readme), as
`dist/embed.js` (a classic script) and `dist/embed.mjs`, an ES module which exports `swfobject` (and
`swfObject`), `SWFObject`, `AwayPlayerComponent`, `configure()` and `VERSION`, and is the package's main
export. For example, from [jsDelivr](https://www.jsdelivr.com):

```html
<div id="game"></div>

<script type="module">
  import { swfobject } from 'https://cdn.jsdelivr.net/npm/@afterswf/afterswf@1/dist/embed.mjs';

  swfobject.embedSWF('game.swf', 'game', 550, 400, '9.0.0', null, { level: 1 });
</script>
```

The player loads its runtime and assets from the same folder as the module. Pin an exact version in
production, e.g. `@afterswf/afterswf@1.0.0`.

With a bundler, `npm install @afterswf/afterswf` and `import { swfobject } from '@afterswf/afterswf'`, then
either serve its `dist/` folder and point `runtimeBaseUrl` at it, or point `runtimeBaseUrl` at jsDelivr's
copy, e.g. `configure({ runtimeBaseUrl: 'https://cdn.jsdelivr.net/npm/@afterswf/afterswf@1.0.0/dist/' })`,
as the bundled module can't find them.

Importing it also defines the global `swfobject`, so existing scripts on the page keep working, and
`configure()` takes the same options as `AWAY_EMBED_CFG`.

### Building

AfterSWF is developed in the [afterswf/afterswf](https://github.com/afterswf/afterswf) monorepo, a pnpm workspace whose `packages/` folder
also holds its forks of avm1, avm2, graphics, playerglobal, renderer, scene and swf-loader, where the fixes
above live. They keep the original package names in their imports (`@awayfl/avm1`, `@awayjs/graphics` etc.),
which every package.json points at the forks in the workspace, so embed and every package it bundles use them.

From the root of the monorepo:

```sh
pnpm install          # links the packages and builds the forks' dist/ folders
pnpm build            # builds every package, in dependency order, then the repo's dist/ folder
pnpm build:runtime    # rebuilds the forks' dist/ and then only dist/runtime.js, for quicker iteration
```

The repo's top-level `dist/`, which is published as `@afterswf/afterswf`, holds the files a page needs:
this package's `embed.js`, `embed.mjs`, `loader.js`, `runtime.js` and `assets/`, and the React component as
`react.mjs`.

To publish a release, follow [RELEASING.md](https://github.com/afterswf/afterswf/blob/main/RELEASING.md).

The build uses the official `@rollup/plugin-typescript` instead of `rollup-plugin-typescript2`, which fails
with current versions of Node and rollup, and pins rollup and TypeScript to versions known to work.

---

# Original AwayFL README

AwayFL helps you save your Flash games and keep them running after 2020!

Check your game on:
https://awayfl.org/swf-tester/

__How to use__

There are 3 main ways to use AwayFL on your site:

1. [As a drop-in replacement for SWFObject](./example/index.html)
    * Load the AwayFL player instead of, or as well as, `swfobject.js` (either order works). For example:
        `<script src="../dist/embed.js"></script>`
    * Existing [SWFObject](https://web.archive.org/web/20140704095451if_/http://code.google.com/p/swfobject/wiki/documentation#STEP_3:_Embed_your_SWF_with) code then embeds AwayFL players instead of Flash. For example:
        `swfobject.embedSWF('Embedded.swf', 'container', '550', '400', '9.0.0', null, {name: 'value'});`
      * SWFObject 2.x, as `swfobject` and `swfObject`: `embedSWF`, `registerObject` (static publishing), `createSWF`, `removeSWF`, `getObjectById`, `getFlashPlayerVersion` (reports 32.0.0), `hasFlashPlayerVersion`, `addDomLoadEvent`, `addLoadEvent`, `getQueryParamValue`, `createCSS`, `switchOffAutoHideShow`, `enableUriEncoding` and `ua`. As with SWFObject, callbacks run once the player element has been created, with `success: false` if it couldn't be; errors loading the SWF are reported by the element's `error` event.
      * SWFObject 1.5: `new SWFObject(swf, id, width, height, version, bgcolor)`, with `addParam`, `addVariable` and `write(elementId)`.
    * Hard-coded Flash `<object>` and `<embed>` markup is replaced with players too, including markup added to the page later. To turn this off, set `AWAY_EMBED_CFG.autoUpgrade = false`.
    * Flash parameters (`<param>`s, SWFObject's `params`, or `<embed>` attributes):
      * `flashvars` become `loaderInfo.parameters` in AS3 and `_root` variables in AS1/2, as do any query string parameters in the SWF's URL
      * `bgcolor` overrides the SWF's background colour, and `scale` sets the stage's scale mode (`salign` isn't supported yet, so the stage is centred)
      * others, such as `wmode`, `allowScriptAccess` and `quality`, are accepted and ignored
    * Attributes such as `id`, `class` (or SWFObject's `styleclass`), `name` and `style` are copied onto the `<awayfl-player>` element.
    * `ExternalInterface` (AS2 and AS3) connects to the page as it did with the Flash plugin: `ExternalInterface.call()` runs in the page, and functions added with `ExternalInterface.addCallback()` become methods of the player element, e.g. `swfobject.getObjectById('game').myCallback()`.
    * Whether a SWF needs AVM1 (AS1/2) or AVM2 (AS3) is detected automatically.
    * Optional: Configure AwayFL using the `AWAY_EMBED_CFG` variable.
        This allows you to customize AwayFL's behavior. For a list of available options, see the [IBindingConfig interface](./src/embed/AwayPlayerComponent.ts).

2. Using the AwayFL loader and a custom config:
    * Grab the template from [/src/embed/embed.html](./src/embed/embed.html)
    * Replace `__LOADER_URL__` with the URL of the AwayFL loader script (`loader.js`)
    * Replace `__GAME_CONFIG__` with a game configuration JSON (or object) conforming to the [AwayFL config interface](./src/loader/iConfigBase.ts).
    * To run your game, add a `GAME` resource record to the `binary` array of the game configuration.
      * Example: `{path: path/to/game.swf, resourceType:'GAME'}`
    * If your game uses external fonts, you will need to create separate SWF file(s) containing these fonts, then add font resource records to the `binary` array. 
      * Example: `{path: path/to/font.swf, resourceType:'FONTS'}`
    
    Full Example:
    ```
    const gameConfig = {
        width: 550,
        height: 400,
        splash: './splash.png',
        progress: { // optional
            back: 'cover url(./progressBack.png)',
            line: #cc0022, // or image, it will passed to progressLine background,
            rect: [0, 0.9, 1, 0.1] // x, y, width, height of preogress line relative container 
        },
        baseUrl: '../dist',
        runtime: ['../dist/runtime.js'],
        binary: [{
            path: 'Embedded.swf',
            resourceType: 'GAME',
            name: 'Game', // not used atm
            meta: {} // not used atm
        }],
    }
    ```

3. Creating a custom loader that loads SWF data from an ArrayBuffer:
    * Load the AwayFL runtime from `dist/runtime.js`
    * Construct the player: `const player = new AWAYFL.Player();`
    * Call `player.loadBuffer(arrayBuffer);`

