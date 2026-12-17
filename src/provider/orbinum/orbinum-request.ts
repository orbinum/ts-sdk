import type { OrbinumMethod, OrbinumMethods } from './methods';

/** A request to `window.orbinum`, typed by method: `params` only where the method has any. */
export type OrbinumRequest<M extends OrbinumMethod> = OrbinumMethods[M]['params'] extends undefined
    ? { method: M; params?: undefined }
    : { method: M; params: OrbinumMethods[M]['params'] };
