// Run by every workspace package's prepublishOnly. Only the root package, @afterswf/afterswf, is published:
// the packages in packages/ are private, as it bundles them all into dist/, so this refuses them in case a
// tool doesn't. Publish with `pnpm release afterswf` from the repo root.
//
// If a package is ever made public again, publishing it has to go through pnpm 12 or later: it turns the
// `workspace:` specs in package.json into npm versions and aliases (`workspace:@afterswf/scene@^0.13.332`
// becomes `npm:@afterswf/scene@^0.13.332`). `npm publish` would ship them unchanged, so the package couldn't
// be installed, and pnpm 11 mangles the aliased ones in peerDependencies.
import { readFileSync } from 'node:fs';

const { name, private: isPrivate } = JSON.parse(readFileSync('package.json', 'utf8'));
if (isPrivate) {
	console.error(`${name} is private: it's bundled into @afterswf/afterswf, which \`pnpm release afterswf\` publishes.`);
	process.exit(1);
}

const agent = process.env.npm_config_user_agent ?? '';
const major = Number(/^pnpm\/(\d+)\./.exec(agent)?.[1]);

if (!(major >= 12)) {
	console.error(`Publish with pnpm 12 or later (\`pnpm release <package>\` from the repo root), not ${agent.split(' ')[0] || 'this'}:`);
	console.error('it converts the workspace: dependency specs, which other tools would publish unchanged.');
	process.exit(1);
}
