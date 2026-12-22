import { fromHex, toHex } from '../../../../foundation';
import { decodeUint } from '../abi';
import { KNOWN_PRECOMPILES } from '../addresses';
import type { DecodedPrecompile } from './decoded-precompile';
import type { PrecompileMethod } from './precompile-method';

/**
 * The calldata `input` (`0x` hex) of a call to the known precompile at `address`,
 * decoded, or null for an unknown one. A Balances transfer's head is the recipient
 * AccountId32 and the amount in planck. Args decode only from a complete head: `decodeUint` substitutes zero past
 * the end, so a half-present field would read as a value nobody encoded, and this
 * input comes from the chain, where a truncated or hand-crafted call is ordinary. An
 * absent field is honest; a fabricated one is not.
 */
const methodOf = (fnSig: string): PrecompileMethod | null => {
    if (fnSig.startsWith('transfer(')) return 'transfer';
    if (fnSig.startsWith('transferKeepAlive(')) return 'transferKeepAlive';
    return null;
};

const hasFullHead = (data: Uint8Array, slots: number): boolean => data.length >= slots * 32;

export function decodePrecompileCalldata(address: string, input: string): DecodedPrecompile | null {
    const info = KNOWN_PRECOMPILES[address.toLowerCase()];
    if (!info || !input || input.length < 10) return null;

    const selector = input.slice(2, 10).toLowerCase();
    const fnSig = info.functions[selector];
    if (!fnSig) return null;

    if (fnSig.startsWith('transfer(') || fnSig.startsWith('transferKeepAlive(')) {
        try {
            const data = fromHex(input.slice(10));
            if (!hasFullHead(data, 2)) return { fnSig, method: methodOf(fnSig), args: {} };
            return {
                fnSig,
                method: methodOf(fnSig),
                args: {
                    recipient: toHex(data.slice(0, 32)),
                    amount: decodeUint(data, 32),
                },
            };
        } catch {
            return { fnSig, method: methodOf(fnSig), args: {} };
        }
    }

    return { fnSig, method: methodOf(fnSig), args: {} };
}
