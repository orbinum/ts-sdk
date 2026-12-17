import { hexToNumber } from '../../../../foundation';
import type { EvmClient } from '../../client';
import { MAX_LOG_BLOCK_RANGE } from '../node';
import type { RawEvmLog } from '../node';
import type { EvmAddressInfo, EvmLog } from '../types';

/**
 * What the chain holds for an EVM address: balance, nonce, code (cut for display) and
 * up to 50 logs it EMITTED in the last 1001 blocks. Each part that fails to read falls
 * back to empty.
 */
export async function getAddressInfo(
    evm: Pick<EvmClient, 'getBlockNumber' | 'getTransactionCount' | 'request'>,
    address: string
): Promise<EvmAddressInfo> {
    const latest = await evm.getBlockNumber().catch(() => 0);
    const fromBlock = `0x${Math.max(0, latest - MAX_LOG_BLOCK_RANGE).toString(16)}`;
    const [balance, nonce, code, logs] = await Promise.all([
        evm.request<string | null>('eth_getBalance', [address, 'latest']).catch(() => null),
        evm.getTransactionCount(address).catch(() => 0),
        evm.request<string | null>('eth_getCode', [address, 'latest']).catch(() => null),
        evm
            .request<RawEvmLog[] | null>('eth_getLogs', [{ fromBlock, toBlock: 'latest', address }])
            .catch(() => []),
    ]);

    const codeHex = code ?? '0x';
    const isContract = codeHex !== '0x' && codeHex.length > 2;
    const codeBytes = isContract ? Math.floor((codeHex.length - 2) / 2) : 0;
    const recentLogs: EvmLog[] = (logs ?? []).slice(-50).map((l) => ({
        address: l.address,
        topics: l.topics,
        data: l.data,
        blockNumber: hexToNumber(l.blockNumber),
        transactionHash: l.transactionHash,
        logIndex: hexToNumber(l.logIndex),
    }));

    return {
        address,
        isContract,
        balance: balance ?? '0x0',
        nonce:
            typeof nonce === 'number' ? nonce : hexToNumber((nonce as unknown as string) ?? '0x0'),
        codeSize: codeBytes,
        code: isContract ? (codeHex.length > 202 ? `${codeHex.slice(0, 202)}…` : codeHex) : '0x',
        recentLogs,
    };
}
