/**
 * A known precompile: its display `name` (e.g. "ShieldedPool") and its `functions`,
 * from 4-byte hex selector (no `0x`) to function signature.
 */
export interface KnownPrecompileInfo {
    name: string;
    functions: Record<string, string>;
}
