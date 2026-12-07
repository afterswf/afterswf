'use client';
import { forwardRef, useRef, useImperativeHandle, useEffect, createElement, useLayoutEffect } from 'react';

const defaultRuntimeBaseUrl = "https://cdn.jsdelivr.net/npm/@afterswf/afterswf@1.0.0/dist/";

/**
 * Where the player loads its runtime and assets from unless runtimeBaseUrl is set: jsDelivr, for the
 * version of the package it came with, as bundling separates the component from those files
 */
const DEFAULT_RUNTIME_BASE_URL = defaultRuntimeBaseUrl;
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
let embed;
/**
 * Loads @afterswf/embed, which defines <awayfl-player>, in the browser only, as it
 * uses window and document as soon as it's imported
 */
function loadEmbed() {
    return embed || (embed = import('./embed.mjs'));
}
function cssSize(value) {
    return typeof value === 'number' ? value + 'px' : value;
}
function toQueryString(flashvars) {
    if (typeof flashvars === 'string') {
        return flashvars;
    }
    const query = new URLSearchParams();
    for (const name in flashvars) {
        query.append(name, String(flashvars[name]));
    }
    return query.toString();
}
/**
 * Plays a SWF with AfterSWF. The ref is the <awayfl-player> element, so functions
 * the SWF adds with ExternalInterface.addCallback() are methods of ref.current.
 */
const AfterSWF = forwardRef(function AfterSWF(props, ref) {
    const { src, width = 550, height = 400, flashvars, params, runtimeBaseUrl, onLoad, onProgress, onError, externalFunctions, style, ...attributes } = props;
    const element = useRef(null);
    // the latest props, without resubscribing whenever they change
    const latest = useRef({ onLoad, onProgress, onError, externalFunctions });
    latest.current = { onLoad, onProgress, onError, externalFunctions };
    // the player reads these once, as <param>s, so it's remounted when they change
    const config = {
        movie: src,
        runtimeBaseUrl: runtimeBaseUrl || DEFAULT_RUNTIME_BASE_URL,
    };
    for (const name in params) {
        config[name] = String(params[name]);
    }
    if (flashvars !== undefined) {
        config.flashvars = toQueryString(flashvars);
    }
    const key = JSON.stringify(config);
    // but its size is applied by its style, without reloading it
    config.width = String(width);
    config.height = String(height);
    useImperativeHandle(ref, () => element.current, [key]);
    useEffect(() => {
        loadEmbed().catch((e) => { var _a, _b; return (_b = (_a = latest.current).onError) === null || _b === void 0 ? void 0 : _b.call(_a, String(e && e.message || e)); });
    }, []);
    useIsomorphicLayoutEffect(() => {
        const player = element.current;
        if (!player) {
            return;
        }
        const load = () => { var _a, _b; return (_b = (_a = latest.current).onLoad) === null || _b === void 0 ? void 0 : _b.call(_a); };
        const progress = (event) => { var _a, _b; return (_b = (_a = latest.current).onProgress) === null || _b === void 0 ? void 0 : _b.call(_a, event.detail); };
        const error = (event) => { var _a, _b; return (_b = (_a = latest.current).onError) === null || _b === void 0 ? void 0 : _b.call(_a, event.message); };
        player.addEventListener('load', load);
        player.addEventListener('progress', progress);
        player.addEventListener('error', error);
        return () => {
            player.removeEventListener('load', load);
            player.removeEventListener('progress', progress);
            player.removeEventListener('error', error);
        };
    }, [key]);
    const functionNames = Object.keys(externalFunctions || {}).sort().join(',');
    useEffect(() => {
        if (!functionNames) {
            return;
        }
        const global = window;
        const names = functionNames.split(',');
        const previous = names.map((name) => Object.getOwnPropertyDescriptor(global, name));
        names.forEach((name) => {
            global[name] = (...args) => { var _a, _b; return (_b = (_a = latest.current.externalFunctions) === null || _a === void 0 ? void 0 : _a[name]) === null || _b === void 0 ? void 0 : _b.call(_a, ...args); };
        });
        return () => names.forEach((name, i) => {
            if (previous[i]) {
                Object.defineProperty(global, name, previous[i]);
            }
            else {
                delete global[name];
            }
        });
    }, [functionNames]);
    const sizedStyle = { width: cssSize(width), height: cssSize(height), ...style };
    return createElement('awayfl-player', { ...attributes, key, ref: element, style: sizedStyle }, Object.keys(config).map((name) => createElement('param', { key: name, name, value: config[name] })));
});

export { AfterSWF, DEFAULT_RUNTIME_BASE_URL };
