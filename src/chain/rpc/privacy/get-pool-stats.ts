import { isCanonicalDigestHex } from '../../../foundation';
import { MERKLE_DEPTH } from '../../../protocol/merkle';
import { withBusyRetry } from '../busy';
import type { RpcRequester, RpcV2PoolStats } from '../types';

const MAX_ASSETS = 1024;

const fail = (what: string): never => {
    throw new Error(`pool stats: the node returned ${what}`);
};

const count = (v: unknown, what: string): number =>
    Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : fail(what);

const amount = (v: unknown, what: string): string =>
    typeof v === 'string' && /^(0|[1-9]\d{0,38})$/.test(v) && BigInt(v) < 1n << 128n
        ? v
        : fail(what);

/**
 * The shielded pool's aggregate statistics, read at one block. Every field is checked
 * before it is returned: the root a canonical digest, counts non-negative integers,
 * amounts `u128` decimal strings, asset ids `u32`, the depth `MERKLE_DEPTH`. A
 * malformed answer throws rather than reaching a display as a plausible figure.
 */
export async function getPoolStats(node: RpcRequester): Promise<RpcV2PoolStats> {
    const raw = await withBusyRetry(() => node.request<unknown>('privacy_getPoolStats', []));
    if (!raw || typeof raw !== 'object') return fail('no statistics');
    const r = raw as Record<string, unknown>;
    const merkleRoot = r['merkle_root'];
    if (!isCanonicalDigestHex(merkleRoot)) return fail('a malformed root');
    if (r['tree_depth'] !== MERKLE_DEPTH) fail('an unexpected tree depth');
    const balances = r['asset_balances'];
    if (!Array.isArray(balances) || balances.length > MAX_ASSETS) fail('malformed asset balances');
    return {
        merkleRoot,
        commitmentCount: count(r['commitment_count'], 'a malformed commitment count'),
        nullifierCount: count(r['nullifier_count'], 'a malformed nullifier count'),
        totalBalance: amount(r['total_balance'], 'a malformed total balance'),
        assetBalances: (balances as unknown[]).map((entry) => {
            const e = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
            const assetId = count(e['asset_id'], 'a malformed asset id');
            if (assetId > 0xffff_ffff) fail('a malformed asset id');
            return { assetId, balance: amount(e['balance'], 'a malformed asset balance') };
        }),
        treeDepth: MERKLE_DEPTH,
    };
}
