import { KNOWN_PRECOMPILES } from './known-precompiles';

/** The display name of a known precompile address, or null for any other address. */
export function getPrecompileLabel(address: string | null | undefined): string | null {
    if (!address) return null;
    return KNOWN_PRECOMPILES[address.toLowerCase()]?.name ?? null;
}
