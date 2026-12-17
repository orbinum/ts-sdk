import type { EvmClient } from '../../client';
import { MAX_BLOCK_SCAN, parseBlock } from '../node';
import type { RawEvmBlock } from '../node';
import type { EvmBlock } from '../types';

/** The `count` (at most 1000) most recent blocks, latest first. */
export async function getLatestBlocks(
    evm: Pick<EvmClient, 'getBlockNumber' | 'batchRequest'>,
    count = 10
): Promise<EvmBlock[]> {
    const latest = await evm.getBlockNumber();
    const nums = Array.from(
        { length: Math.min(count, MAX_BLOCK_SCAN, latest + 1) },
        (_, i) => latest - i
    );
    const results = await evm
        .batchRequest<(RawEvmBlock | null)[]>(
            nums.map((n) => ({
                method: 'eth_getBlockByNumber',
                params: [`0x${n.toString(16)}`, false],
            }))
        )
        .catch(() => nums.map(() => null) as (RawEvmBlock | null)[]);
    return results.filter((b): b is RawEvmBlock => b !== null && !!b.hash).map(parseBlock);
}
