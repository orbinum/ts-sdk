import type { EvmClient } from '../../client';

/** The transaction count (nonce) of `address`, or 0 on error. */
export async function getAddressNonce(
    evm: Pick<EvmClient, 'getTransactionCount'>,
    address: string
): Promise<number> {
    try {
        return await evm.getTransactionCount(address);
    } catch {
        return 0;
    }
}
