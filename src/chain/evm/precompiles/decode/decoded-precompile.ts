import type { PrecompileMethod } from './precompile-method';

/**
 * A precompile call decoded: its signature, the operation (null only when the args
 * could not be decoded either: every signature decoded maps to a name) and the raw
 * args (bigint amounts, hex strings for bytes32; display formatting is the caller's).
 */
export type DecodedPrecompile = {
    fnSig: string;
    method: PrecompileMethod | null;
    args: Record<string, unknown>;
};
