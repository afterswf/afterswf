// Assembles the top-level dist/ folder from embed's and react's own (ignored) build output: just what a
// page or web app needs to play Flash content. `pnpm build` runs it last.
//
//   embed.js     classic script, a drop-in replacement for SWFObject (globals swfobject and SWFObject)
//   embed.mjs    the same as an ES module, exporting swfobject, SWFObject, configure() etc.
//   react.mjs    the React component, which imports embed.mjs when it mounts; only React apps load it
//   loader.js, runtime.js and assets/: what the player loads, by default from the folder embed.js or
//                embed.mjs is in, but for react.mjs from jsDelivr (@afterswf/afterswf@<version>/dist/,
//                the root package.json's version), as React apps are bundled (both change with
//                runtimeBaseUrl). So rebuild dist/ after changing that version: pnpm release afterswf does
//   embed.d.mts, react.d.mts: types for the ES modules
//
// Source maps and embed's HISTORY.txt and VERSIONS.txt are left out. Nothing in it depends on the date,
// so rebuilding unchanged code leaves dist/ unchanged.
import { rollup } from 'rollup';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const embed = path.join(root, 'packages/embed/dist');
const react = path.join(root, 'packages/react/dist');
const dist = path.join(root, 'dist');

const scripts = ['embed.js', 'embed.mjs', 'loader.js', 'runtime.js'];
const needed = [
	...[...scripts, 'assets/fonts.swf', 'assets/builtins'].map((f) => path.join(embed, f)),
	path.join(react, 'index.js'),
	path.join(react, 'index.d.ts'),
];
const missing = needed.filter((f) => !existsSync(f));
if (missing.length) {
	console.error(`Missing ${missing.map((f) => path.relative(root, f)).join(', ')}: run pnpm build first`);
	process.exit(1);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

// without their source maps, so their sourceMappingURL comments would only make devtools complain
for (const file of scripts) {
	const code = readFileSync(path.join(embed, file), 'utf8');
	writeFileSync(path.join(dist, file), code.replace(/\n\/\/# sourceMappingURL=\S+\s*$/, '\n'));
}
cpSync(path.join(embed, 'assets'), path.join(dist, 'assets'), { recursive: true });

// react's index.js with embed imported from next to it, and its default runtimeBaseUrl this package on
// jsDelivr (packages/react/src/runtimeBaseUrl.ts is the module it swaps); React stays the app's own import
const DEFAULT_URL = '\0afterswf-runtime-base-url';
const { name, version } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const cdnUrl = `https://cdn.jsdelivr.net/npm/${name}@${version}/dist/`;
const bundle = await rollup({
	input: path.join(react, 'index.js'),
	external: ['react', '@afterswf/embed'],
	plugins: [{
		name: 'afterswf-dist',
		resolveId: (source) => (source === './runtimeBaseUrl.js' ? DEFAULT_URL : null),
		load: (id) => (id === DEFAULT_URL ? `export const defaultRuntimeBaseUrl = ${JSON.stringify(cdnUrl)};\n` : null),
	}],
	onwarn(warning, warn) {
		// 'use client' is put back as a banner
		if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return;
		throw new Error(`react.mjs: ${warning.message}`);
	},
});
await bundle.write({
	file: path.join(dist, 'react.mjs'),
	format: 'es',
	banner: "'use client';",
	paths: { '@afterswf/embed': './embed.mjs' },
});
await bundle.close();

// types: a .d.mts goes with each .mjs
cpSync(path.join(root, 'packages/embed/types/index.d.ts'), path.join(dist, 'embed.d.mts'));
const reactTypes = readFileSync(path.join(react, 'index.d.ts'), 'utf8').replaceAll("from '@afterswf/embed'", "from './embed.mjs'");
const unmapped = [...reactTypes.matchAll(/from '([^']+)'/g)].map((m) => m[1]).filter((s) => s !== 'react' && s !== './embed.mjs');
if (unmapped.length) throw new Error(`react.d.mts: map ${unmapped.join(', ')} to something in dist/`);
writeFileSync(path.join(dist, 'react.d.mts'), reactTypes);

console.log(`dist/: ${scripts.join(', ')}, react.mjs, assets/ and types`);
