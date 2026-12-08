Releasing AfterSWF
==================

AfterSWF is published to npm as `@afterswf/afterswf`, the repo's root package, which publishes the committed
`dist/`: the player (`packages/embed`) and the React component (`packages/react`), with the seven forks of
AwayFL and AwayJS packages in `packages/` bundled into the player. It's the only package published: every
package in `packages/` is `"private": true`, and `pnpm release` and their `prepublishOnly` refuse them.

`dist/react.mjs` loads the player from `@afterswf/afterswf@<version>` on jsDelivr by default, and the
player reports that version too (embed's build takes it from the root package.json), so
`pnpm release afterswf` rebuilds `dist/` when it bumps the version. If you change it by hand, run
`pnpm build` and commit `dist/` with it.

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

lists `@afterswf/afterswf`'s version here and on npm, and the number of commits since its last release.

## 4. Publish

From a clean working tree on `main`:

```sh
git checkout -- dist        # if a build has changed it: pnpm release afterswf rebuilds it
pnpm release afterswf
git push --follow-tags
```

If the current version is already on npm, `pnpm release afterswf` first bumps the patch version with
`npm version patch --no-git-tag-version`, builds embed as a release (which adds the commits since the last
release to `packages/embed/HISTORY.txt`) and react, and rebuilds `dist/`. It commits all that as
`@afterswf/afterswf@<version>`, tags it the same, and runs `pnpm publish`. A version that isn't on npm
yet, such as one you've bumped by hand (`npm version minor --no-git-tag-version` for new features, then
`pnpm build` and commit `dist/` with it) or one left by a failed publish, is published as it is.

`pnpm release --dry-run afterswf` bumps, commits and tags nothing, and runs `pnpm publish --dry-run`.
Other options, such as `--otp=123456` or `--no-git-checks`, are passed on to `pnpm publish`.

## Versions

`@afterswf/afterswf` follows [semver](https://semver.org) on its own.

The forks keep upstream's version numbers, although they're no longer released. When merging upstream, if
`version` conflicts in `package.json`, keep whichever is higher, ours or upstream's. Their
`peerDependencies` on each other (`"@awayjs/scene": "workspace:@afterswf/scene@^0.13.332"`) only link the
workspace packages, so their minimums don't need to be kept up to date.

## Check it

```sh
npm view @afterswf/afterswf version
```

New versions can take a few minutes to appear. Then try the jsDelivr examples in the READMEs at the root and
in `packages/embed` and `packages/react`.
