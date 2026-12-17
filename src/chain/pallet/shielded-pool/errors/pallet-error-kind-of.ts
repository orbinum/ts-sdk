import { ERROR_KINDS } from './error-kinds';
import type { PalletErrorKind } from './pallet-error-kind';

/** Classifies a pallet error NAME: `unknown` for anything unrecognised, a runtime newer than this SDK included. */
export function palletErrorKind(name: string): PalletErrorKind {
    return ERROR_KINDS[name] ?? 'unknown';
}
