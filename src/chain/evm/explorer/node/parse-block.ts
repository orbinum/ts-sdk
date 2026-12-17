import { hexToNumber } from '../../../../foundation';
import type { EvmBlock } from '../types';
import type { RawEvmBlock } from './raw';

/** A raw block as an `EvmBlock`. */
export function parseBlock(b: RawEvmBlock): EvmBlock {
    return {
        hash: b.hash,
        number: hexToNumber(b.number),
        timestamp: hexToNumber(b.timestamp),
        transactions: b.transactions.map((tx) => (typeof tx === 'string' ? tx : tx.hash)),
        gasUsed: hexToNumber(b.gasUsed).toString(),
        gasLimit: hexToNumber(b.gasLimit).toString(),
        miner: b.miner,
        parentHash: b.parentHash,
    };
}
