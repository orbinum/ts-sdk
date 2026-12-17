import { hexToNumber } from '../../../../foundation';
import type { EvmClient } from '../../client';
import { ERC_EVENT_TOPICS } from '../../erc';
import { addressWord, MAX_LOG_BLOCK_RANGE } from '../node';
import type { RawEvmLog } from '../node';
import type { TokenTransfer } from '../types';

/**
 * The token's ERC-20 `Transfer` logs in the last 1001 blocks, latest first, at most
 * 100; with `holderAddress`, only those it sent or received.
 */
export async function getTokenTransfers(
    evm: Pick<EvmClient, 'getBlockNumber' | 'request'>,
    address: string,
    holderAddress?: string
): Promise<TokenTransfer[]> {
    const TRANSFER = ERC_EVENT_TOPICS.Transfer;
    const latest = await evm.getBlockNumber().catch(() => 0);
    const fromBlock = `0x${Math.max(0, latest - MAX_LOG_BLOCK_RANGE).toString(16)}`;
    const logsFor = (topics: (string | null)[]) =>
        evm
            .request<RawEvmLog[]>('eth_getLogs', [
                { fromBlock, toBlock: 'latest', address, topics },
            ])
            .catch(() => [] as RawEvmLog[]);

    let logs: RawEvmLog[];
    if (holderAddress) {
        const padded = `0x${addressWord(holderAddress)}`;
        const [sent, received] = await Promise.all([
            logsFor([TRANSFER, padded]),
            logsFor([TRANSFER, null, padded]),
        ]);
        const merged = [...(sent ?? []), ...(received ?? [])];
        merged.sort((a, b) => hexToNumber(b.blockNumber) - hexToNumber(a.blockNumber));
        logs = merged.slice(0, 100);
    } else {
        const all = await logsFor([TRANSFER]);
        logs = (all ?? []).slice(-100).toReversed();
    }

    return logs.map((l) => ({
        transactionHash: l.transactionHash,
        blockNumber: hexToNumber(l.blockNumber),
        from: `0x${(l.topics[1] ?? '').slice(-40)}`,
        to: `0x${(l.topics[2] ?? '').slice(-40)}`,
        value: l.data,
        logIndex: hexToNumber(l.logIndex),
    }));
}
