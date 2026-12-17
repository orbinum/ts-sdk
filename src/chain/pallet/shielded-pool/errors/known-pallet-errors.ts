import { ERROR_KINDS } from './error-kinds';

/** Every error name classified: useful to a host building a copy table. */
export const KNOWN_PALLET_ERRORS: readonly string[] = Object.freeze(Object.keys(ERROR_KINDS));
