import { VERSION } from '@afterswf/embed/version';

// jsDelivr, as bundling separates embed.mjs from the player's files. The repo's dist/ build swaps this
// module for one pointing at the @afterswf/afterswf package being built (see scripts/build-dist.mjs).
export const defaultRuntimeBaseUrl = `https://cdn.jsdelivr.net/npm/@afterswf/embed@${VERSION}/dist/`;
