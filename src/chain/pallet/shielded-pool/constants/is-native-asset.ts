import { NATIVE_ASSET_ID } from './native-asset-id';

/**
 * Whether an asset id refers to the native token. An unparseable id is not (treating
 * it as one would fold an unknown token into an ORB total); strings are decimal or `0x`
 * hex only, since `BigInt('')` and `BigInt(' 0 ')` both read as zero.
 */
export function isNativeAsset(assetId: bigint | number | string): boolean {
    if (typeof assetId === 'string' && !/^(\d+|0x[0-9a-f]+)$/i.test(assetId)) return false;
    try {
        return BigInt(assetId) === NATIVE_ASSET_ID;
    } catch {
        return false;
    }
}
