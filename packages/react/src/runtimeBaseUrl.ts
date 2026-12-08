import { VERSION } from '@afterswf/embed/version';

// jsDelivr, as bundling separates embed.mjs from the player's files. VERSION is @afterswf/afterswf's, which
// embed's build takes from the root package.json. The repo's dist/ build swaps this module for one with the
// same URL built in, so dist/react.mjs only imports ./embed.mjs (see scripts/build-dist.mjs).
export const defaultRuntimeBaseUrl = `https://cdn.jsdelivr.net/npm/@afterswf/afterswf@${VERSION}/dist/`;
