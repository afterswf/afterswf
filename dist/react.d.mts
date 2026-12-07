import type { HTMLAttributes } from 'react';
import type { AwayPlayerComponent } from './embed.mjs';
export type { AwayPlayerComponent } from './embed.mjs';
export type FlashValue = string | number | boolean;
export interface AfterSWFProps extends Omit<HTMLAttributes<HTMLElement>, 'onLoad' | 'onError' | 'onProgress' | 'children'> {
    /** URL of the SWF */
    src: string;
    /** Width in pixels, or a CSS length such as "100%" (default 550) */
    width?: number | string;
    /** Height in pixels, or a CSS length such as "100%" (default 400) */
    height?: number | string;
    /** FlashVars, as an object or a query string (a=1&b=2) */
    flashvars?: Record<string, FlashValue> | string;
    /**
     * Flash parameters such as bgcolor, scale and salign, and AfterSWF options
     * such as smoothBitmaps and backgroundColor
     */
    params?: Record<string, FlashValue>;
    /**
     * Where the player's loader.js, runtime.js and assets/ are served from, e.g. "/afterswf/"
     * for your own copy of them. Defaults to DEFAULT_RUNTIME_BASE_URL (jsDelivr).
     */
    runtimeBaseUrl?: string;
    /** Called when the SWF has loaded */
    onLoad?: () => void;
    /** Called with loading progress, from 0 to 1 */
    onProgress?: (progress: number) => void;
    /** Called if the SWF can't be loaded */
    onError?: (message: string) => void;
    /**
     * Functions the SWF can call with ExternalInterface.call(), which looks them
     * up in the page's global scope, so they're defined as globals while it's mounted
     */
    externalFunctions?: Record<string, (...args: any[]) => any>;
}
/**
 * Where the player loads its runtime and assets from unless runtimeBaseUrl is set: jsDelivr, for the
 * version of the package it came with, as bundling separates the component from those files
 */
export declare const DEFAULT_RUNTIME_BASE_URL: string;
/**
 * Plays a SWF with AfterSWF. The ref is the <awayfl-player> element, so functions
 * the SWF adds with ExternalInterface.addCallback() are methods of ref.current.
 */
export declare const AfterSWF: import("react").ForwardRefExoticComponent<AfterSWFProps & import("react").RefAttributes<AwayPlayerComponent | null>>;
