import { hexToBigint } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/**
 * The gas price in wei, padded by `bumpPercent` (25). `eth_gasPrice` reports the base
 * fee exactly, and the base fee moves between signing and the pool's next
 * revalidation: a transaction priced at the bare minimum is evicted as
 * `GasPriceTooLow` the moment it rises, stranding every later nonce from the account.
 */
export async function getEvmGasPrice(evm: RpcRequester, bumpPercent = 25): Promise<bigint> {
    const hex = await evm.request<string>('eth_gasPrice', []);
    return (hexToBigint(hex) * BigInt(100 + bumpPercent)) / 100n;
}
