/**
 * Asset id of the chain's native token: zero, the runtime's reserved id, not a
 * convention a wallet may pick. Balances across assets must never be summed, and a
 * note's asset is part of its commitment, so mistaking a token for the native asset
 * produces a total that means nothing.
 */
export const NATIVE_ASSET_ID = 0n;
