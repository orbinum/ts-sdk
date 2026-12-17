import { hexToNumber } from '../../../../foundation';
import type { EvmTransaction } from '../types';
import { hexToDecimalStr } from './hex-to-decimal-str';
import type { RawEvmReceipt, RawEvmTx } from './raw';

/** A raw transaction and its receipt, if any, as an `EvmTransaction`. */
export function parseTx(tx: RawEvmTx, receipt: RawEvmReceipt | null): EvmTransaction {
    const parsed: EvmTransaction = {
        hash: tx.hash,
        blockNumber: tx.blockNumber ? hexToNumber(tx.blockNumber) : 0,
        from: tx.from,
        to: tx.to ?? null,
        value: tx.value,
        gasUsed: receipt ? hexToNumber(receipt.gasUsed).toString() : '0',
        gasPrice: hexToDecimalStr(tx.gasPrice),
        nonce: hexToNumber(tx.nonce),
        input: tx.input ?? '0x',
        status: receipt ? hexToNumber(receipt.status) : 0,
        contractAddress: receipt?.contractAddress ?? null,
        timestamp: null,
    };
    if (tx.blockHash) parsed.blockHash = tx.blockHash;
    return parsed;
}
