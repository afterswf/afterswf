Releasing AfterSWF
==================

AfterSWF is published to npm as `@afterswf/afterswf`, the repo's root package, which publishes the committed
`dist/`: the player (`packages/embed`) and the React component (`packages/react`), built with the seven
forks of AwayFL and AwayJS packages in `packages/`, which are published as packages of their own. Release
the forks that have changed, then `pnpm release afterswf`, which rebuilds `dist/` from all of them.

| Package | Folder | Depends on |
|---|---|---|
| `@afterswf/renderer` | `packages/renderer` | |
| `@afterswf/graphics` | `packages/graphics` | renderer |
| `@afterswf/scene` | `packages/scene` | renderer, graphics |
| `@afterswf/swf-loader` | `packages/swf-loader` | renderer, graphics, scene |
| `@afterswf/avm2` | `packages/avm2` | graphics, scene, swf-loader |
| `@afterswf/avm1` | `packages/avm1` | renderer, graphics, scene, swf-loader |
| `@afterswf/playerglobal` | `packages/playerglobal` | renderer, graphics, scene, swf-loader, avm2 |
| `@afterswf/embed` | `packages/embed` | all of the above, bundled into its `dist/`; part of `@afterswf/afterswf` |
| `@afterswf/react` | `packages/react` | embed; part of `@afterswf/afterswf` |
| `@afterswf/afterswf` | the root (`pnpm release afterswf`) | embed and react, built into `dist/` |

`dist/react.mjs` loads the player from `@afterswf/afterswf@<version>` on jsDelivr by default, with the
root package.json's version built in, so `pnpm release afterswf` rebuilds `dist/` when it bumps that
version. If you change it by hand, run `pnpm dist` and commit `dist/` with it.

You need to be logged in to npm (`npm whoami`) as a member of the `afterswf` organisation.

## 1. Merge upstream changes (if there are any)

See "Pulling in upstream changes" in [AGENTS.md](./AGENTS.md).

## 2. Test the packages together

```sh
pnpm install
pnpm build
```

Then test against real content, e.g. the reference app described in [AGENTS.md](./AGENTS.md).

## 3. See what's changed

```sh
pnpm release
```

lists each package's version here and on npm, and the commits in its folder since its last tag.

## 4. Publish

From a clean working tree on `main`:

```sh
git checkout -- dist                # if a build has changed it: pnpm release afterswf rebuilds it
pnpm release scene avm1 afterswf    # the packages to release, in any order
git push --follow-tags
```

`pnpm release` publishes the packages you name in dependency order. For each one, if its current version is
already on npm, it first bumps the patch version with `npm version patch --no-git-tag-version`, which runs
the package's `preversion` and `version` scripts (the forks' commit `index.ts` and build; embed's builds
and adds the commits since its last release to `HISTORY.txt`). For `@afterswf/afterswf` (and embed and
react), it then rebuilds the top-level `dist/`. It commits all that as `<name>@<version>`, tags the release `<name>@<version>`, e.g.
`@afterswf/scene@0.13.333`, and runs `pnpm publish`, whose `prepublishOnly` builds the package again
(builds are reproducible, so npm gets the same files as `dist/`). A version that isn't on npm yet, such as
one you've bumped by hand (`npm version minor --no-git-tag-version` for a breaking change, then commit it)
or one left by a failed publish, is published as it is; for `@afterswf/afterswf`, run `pnpm build` and
commit `dist/` with it.

`pnpm release --dry-run <packages>` bumps, commits and tags nothing, and runs `pnpm publish --dry-run`.
Other options, such as `--otp=123456` or `--no-git-checks`, are passed on to `pnpm publish`.

Publish with pnpm 12 or later, which `packageManager` in the root `package.json` selects. Each package's
`prepublishOnly` refuses anything else: `npm publish` would ship the `workspace:` specs in package.json
as they are, so the package couldn't be installed, and pnpm 11 mangles the aliased ones in
`peerDependencies`.

## Versions

The forks follow upstream's version numbers. When merging upstream, if `version` conflicts in
`package.json`, keep whichever is higher, ours or upstream's, so versions never go backwards. Don't add
suffixes such as `-afterswf.1`: they make pre-release versions, which sort before the version they're
based on and which version ranges such as `^0.13.325` don't match.

The forks' `peerDependencies` on each other look like
`"@awayjs/scene": "workspace:@afterswf/scene@^0.13.332"`, which pnpm publishes as
`"npm:@afterswf/scene@^0.13.332"`, so consumers have to satisfy that range from npm. If a package now needs
a newer version of another, raise that minimum, and release the other package first: `pnpm release`
refuses to publish a package whose peer ranges nothing on npm satisfies, unless it's releasing that peer
in the same run. Their `devDependencies` (`workspace:@afterswf/scene@^`) are published with the current
version, but don't affect anyone installing them.

## Check them

```sh
npm view @afterswf/afterswf version
```

New versions can take a few minutes to appear. Then try the jsDelivr examples in the READMEs at the root and
in `packages/embed` and `packages/react`.
