import { fromHex, toHex } from '../../../foundation';
import type { TxResult } from '../../client/types';

const MAGIC = Uint8Array.of(0x6f, 0x72, 0x62, 0x76);

/**
 * The Ethereum transaction hash the node's RPC gives an included `EVM.call` or `EVM.create`
 * (`evmCall`, `evmCreate`): `"orbv" ‖ block number ‖ extrinsic index ‖ extrinsic hash[..20]`,
 * numbers as big-endian u32. `eth_getTransactionByHash`, `eth_getTransactionReceipt` and
 * `eth_getLogs` answer for it as for any transaction, so a dapp waits on it as on one. Null
 * when the result does not say where the extrinsic landed.
 */
export function virtualEvmTxHash(
    result: Pick<TxResult, 'txHash' | 'blockNumber' | 'blockIndex'>
): string | null {
    if (result.blockIndex === undefined) return null;
    const hash = new Uint8Array(32);
    const view = new DataView(hash.buffer);
    hash.set(MAGIC, 0);
    view.setUint32(4, result.blockNumber);
    view.setUint32(8, result.blockIndex);
    hash.set(fromHex(result.txHash).slice(0, 20), 12);
    return toHex(hash);
}
