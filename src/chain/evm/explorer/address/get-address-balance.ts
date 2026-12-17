import type { EvmClient } from '../../client';

/** The native balance of `address` in wei (rendering it is the caller's), or 0n on error. */
export async function getAddressBalance(
    evm: Pick<EvmClient, 'getBalance'>,
    address: string
): Promise<bigint> {
    try {
        return await evm.getBalance(address);
    } catch {
        return 0n;
    }
}
