// Run by every package's prepublishOnly. Publishing has to go through pnpm 12 or later: it turns the
// `workspace:` specs in package.json into npm versions and aliases (`workspace:@afterswf/scene@^0.13.332`
// becomes `npm:@afterswf/scene@^0.13.332`). `npm publish` would ship them unchanged, so the package couldn't
// be installed, and pnpm 11 mangles the aliased ones in peerDependencies.
// Use `pnpm release <package>` from the repo root, which also bumps the version when it's already on npm.
const agent = process.env.npm_config_user_agent ?? '';
const major = Number(/^pnpm\/(\d+)\./.exec(agent)?.[1]);

if (!(major >= 12)) {
	console.error(`Publish with pnpm 12 or later (\`pnpm release <package>\` from the repo root), not ${agent.split(' ')[0] || 'this'}:`);
	console.error('it converts the workspace: dependency specs, which other tools would publish unchanged.');
	process.exit(1);
}
