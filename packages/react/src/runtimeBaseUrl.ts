import { VERSION } from '@afterswf/embed/version';

// jsDelivr, for the installed version of @afterswf/embed, as apps bundle embed.mjs away from its
// runtime and assets. The repo's top-level dist/ build replaces this module with the folder its
// react.mjs is in, as embed's files are next to it there (see scripts/build-dist.mjs).
export const defaultRuntimeBaseUrl = `https://cdn.jsdelivr.net/npm/@afterswf/embed@${VERSION}/dist/`;
