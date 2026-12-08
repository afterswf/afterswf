// Publishes packages to npm, in dependency order. Only the root package, @afterswf/afterswf, is public:
// the packages in packages/ are private, as it bundles them into dist/, so they're refused here (and by
// their prepublishOnly). The rest of this still handles workspace packages, in case one is made public.
//
//   pnpm release                      lists each public package's version, npm's latest and the commits since its last tag
//   pnpm release afterswf             releases the root package, @afterswf/afterswf, which publishes dist/
//   pnpm release --dry-run afterswf   shows what would happen, changing nothing
//
// Any other --options are passed on to `pnpm publish` (e.g. --otp=123456, --no-git-checks).
//
// For each package: if its version is already on npm, the patch version is bumped first with
// `npm version patch --no-git-tag-version`, which runs the package's preversion and version scripts. For the
// root package, embed is then built as a release (adding the commits since the last release to its
// HISTORY.txt), and the top-level dist/ is rebuilt (scripts/build-dist.mjs); both are staged.
// package.json and anything staged are then committed as "<name>@<version>". Every release is tagged
// "<name>@<version>" (e.g. @afterswf/afterswf@1.0.1); the "<folder>/v<version>" and @afterswf/<name>@*
// tags came from the separate repos and from releasing the packages separately. Push afterwards with
// `git push --follow-tags`.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const publishArgs = args.filter((a) => a.startsWith('--') && a !== '--dry-run');
const requested = args.filter((a) => !a.startsWith('--'));

const run = (cmd, cmdArgs, cwd = root, stdio = 'pipe') =>
	execFileSync(cmd, cmdArgs, { cwd, encoding: 'utf8', stdio: stdio === 'inherit' ? 'inherit' : ['ignore', 'pipe', 'pipe'] })?.trim();
const tryRun = (...a) => { try { return run(...a); } catch { return ''; } };

// dir is the folder in packages/, or '.' for the root package, which publishes dist/, built from all of
// them (so its src, for counting changes, is the whole repo), and is ordered after embed and react
const pkgPath = (dir) => (dir === '.' ? root : path.join(root, 'packages', dir));
const readManifest = (dir) => JSON.parse(readFileSync(path.join(pkgPath(dir), 'package.json'), 'utf8'));
const packages = readdirSync(path.join(root, 'packages'))
	.filter((dir) => existsSync(path.join(root, 'packages', dir, 'package.json')))
	.map((dir) => ({ dir, src: `packages/${dir}`, after: [], manifest: readManifest(dir) }));
packages.push({ dir: '.', alias: 'afterswf', src: '.', after: ['@afterswf/embed', '@afterswf/react'], manifest: readManifest('.') });
const byName = new Map(packages.map((p) => [p.manifest.name, p]));

// the workspace packages a spec such as "workspace:@afterswf/scene@^0.13.332" or "workspace:^" points at
function workspaceDeps(manifest, fields = ['dependencies', 'devDependencies', 'peerDependencies']) {
	const deps = [];
	for (const field of fields) {
		for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
			if (!spec.startsWith('workspace:')) continue;
			const alias = /^workspace:(@?[^@]+)@(.*)$/.exec(spec);
			deps.push({ field, name: alias ? alias[1] : name, range: alias ? alias[2] : spec.slice('workspace:'.length) });
		}
	}
	return deps;
}

// dependency order, each package after the workspace packages it depends on
const ordered = [];
const visit = (p, seen = new Set()) => {
	if (ordered.includes(p)) return;
	if (seen.has(p)) throw new Error(`dependency cycle at ${p.manifest.name}`);
	seen.add(p);
	for (const dep of workspaceDeps(p.manifest)) visit(byName.get(dep.name), seen);
	for (const name of p.after) visit(byName.get(name), seen);
	ordered.push(p);
};
packages.forEach((p) => visit(p));

// the top-level dist/ is built from embed's and react's output, and committed with the root package's
// releases, as react.mjs's default runtimeBaseUrl is that package's version on jsDelivr; embed's release
// build adds the commits since the last release to its HISTORY.txt
const updateDist = () => {
	run('pnpm', ['--filter', '@afterswf/embed', 'run', 'build', '--release'], root, 'inherit');
	run('pnpm', ['--filter', '@afterswf/react', 'run', 'build'], root, 'inherit');
	run('node', ['scripts/build-dist.mjs'], root, 'inherit');
	run('git', ['add', '-A', 'dist', 'packages/embed/HISTORY.txt']);
};

const onNpm = (name, range) => tryRun('npm', ['view', `${name}@${range}`, 'version', '--json']) !== '';
const lastTag = ({ dir, manifest }) =>
	tryRun('git', ['describe', '--tags', '--abbrev=0', '--match', `${manifest.name}@*`, '--match', `${dir}/v*`, 'HEAD']);

if (requested.length === 0) {
	console.log('package'.padEnd(24), 'local'.padEnd(10), 'npm'.padEnd(10), 'commits since last tag');
	for (const p of ordered) {
		const { name, version, private: isPrivate } = p.manifest;
		if (isPrivate) continue;
		const latest = tryRun('npm', ['view', name, 'version']) || '-';
		const tag = lastTag(p);
		const count = tag ? run('git', ['rev-list', '--count', `${tag}..HEAD`, '--', p.src]) : '?';
		console.log(name.padEnd(24), version.padEnd(10), latest.padEnd(10), tag ? `${count} since ${tag}` : 'no tag');
	}
	console.log('\nRelease with: pnpm release [--dry-run] <package> ...');
	process.exit(0);
}

const selected = requested.map((r) => {
	const p = byName.get(r) ?? packages.find((x) => x.dir === r || x.alias === r);
	if (!p) throw new Error(`no package called ${r}; use a folder name in packages/, a package name or afterswf`);
	if (p.manifest.private) throw new Error(`${p.manifest.name} is private, as it's bundled into @afterswf/afterswf: release afterswf`);
	return p;
});
const toRelease = ordered.filter((p) => selected.includes(p));

if (!dryRun) {
	const branch = run('git', ['branch', '--show-current']);
	if (branch !== 'main') throw new Error(`release from main, not ${branch || 'a detached HEAD'}`);
	if (run('git', ['status', '--porcelain'])) throw new Error('commit or stash your changes first');
}

console.log(`${dryRun ? 'Dry run: would release' : 'Releasing'} ${toRelease.map((p) => p.manifest.name).join(', ')}\n`);

const released = new Set();
for (const p of toRelease) {
	const cwd = pkgPath(p.dir);
	let { name, version } = readManifest(p.dir);

	if (onNpm(name, version)) {
		if (dryRun) {
			console.log(`${name}@${version} is on npm, so its patch version would be bumped${p.dir === '.' ? ' and dist/ rebuilt' : ''}`);
		} else {
			console.log(`${name}@${version} is on npm, so bumping its patch version`);
			run('npm', ['version', 'patch', '--no-git-tag-version'], cwd, 'inherit');
			version = readManifest(p.dir).version;
			run('git', ['add', 'package.json'], cwd);
			if (p.dir === '.') updateDist();
			run('git', ['commit', '-m', `${name}@${version}`], cwd);
		}
	}

	// consumers get these peer ranges, so something on npm has to satisfy each of them
	for (const dep of workspaceDeps(readManifest(p.dir), ['dependencies', 'peerDependencies'])) {
		if (released.has(dep.name) || onNpm(dep.name, dep.range)) continue;
		const message = `${name} needs ${dep.name}@${dep.range} (${dep.field}), which isn't on npm: release ${dep.name} first`;
		if (!dryRun) throw new Error(message);
		console.warn(`warning: ${message}`);
	}

	if (!dryRun) {
		// a tag on HEAD is left by an earlier attempt whose publish failed
		const tagged = tryRun('git', ['rev-parse', '-q', '--verify', `refs/tags/${name}@${version}^{commit}`]);
		if (!tagged) run('git', ['tag', '-a', `${name}@${version}`, '-m', `${name}@${version}`]);
		else if (tagged !== run('git', ['rev-parse', 'HEAD'])) throw new Error(`tag ${name}@${version} is on another commit`);
	}

	console.log(`\n${dryRun ? 'Packing' : 'Publishing'} ${name}@${version}`);
	run('pnpm', ['publish', ...(dryRun ? ['--dry-run'] : []), ...publishArgs], cwd, 'inherit');
	released.add(name);
}

if (!dryRun) console.log('\nDone. Push the version commits and tags with: git push --follow-tags');
