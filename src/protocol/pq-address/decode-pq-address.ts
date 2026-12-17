import { bech32m } from '@scure/base';
import { PQ_ADDRESS_HRP, PQ_ADDRESS_VERSION } from './pq-address-constants';

/**
 * The 32-byte bundle hash an `orbpq1` address encodes, or null: not bech32m (plain
 * bech32 and mixed case included), another prefix, another version, or another length.
 */
export function decodePqAddress(address: string): Uint8Array | null {
    if (typeof address !== 'string' || address.length > 90) return null;
    try {
        const { prefix, words } = bech32m.decode(address as `${string}1${string}`, 90);
        if (prefix !== PQ_ADDRESS_HRP) return null;
        const data = bech32m.fromWords(words);
        if (data.length !== 33 || data[0] !== PQ_ADDRESS_VERSION) return null;
        return Uint8Array.from(data.subarray(1));
    } catch {
        return null;
    }
}
