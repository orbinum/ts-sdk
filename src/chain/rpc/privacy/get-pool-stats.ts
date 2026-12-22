import { isCanonicalDigestHex } from '../../../foundation';
import { MERKLE_DEPTH } from '../../../protocol/merkle';
import { withBusyRetry } from '../busy';
import type { RpcRequester, RpcV2PoolStats } from '../types';

/**
 * The shielded pool's aggregate statistics, read at one block. Every field is checked
 * before it is returned: the root a canonical digest, counts non-negative integers,
 * amounts `u128` decimal strings, asset ids `u32`, the depth `MERKLE_DEPTH`. A
 * malformed answer throws rather than reaching a display as a plausible figure.
 */
const MAX_ASSETS = 1024;

const fail = (what: string): never => {
    throw new Error(`pool stats: the node returned ${what}`);
};

const count = (v: unknown, what: string): number =>
    typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : fail(what);

const amount = (v: unknown, what: string): string =>
    typeof v === 'string' && /^(0|[1-9]\d{0,38})$/.test(v) && BigInt(v) < 1n << 128n
        ? v
        : fail(what);

export async function getPoolStats(node: RpcRequester): Promise<RpcV2PoolStats> {
    const raw = await withBusyRetry(() => node.request<unknown>('privacy_getPoolStats', []));
    if (!raw || typeof raw !== 'object') return fail('no statistics');
    const merkleRoot: unknown = Reflect.get(raw, 'merkle_root');
    if (!isCanonicalDigestHex(merkleRoot)) return fail('a malformed root');
    if (Reflect.get(raw, 'tree_depth') !== MERKLE_DEPTH) fail('an unexpected tree depth');
    const balances: unknown = Reflect.get(raw, 'asset_balances');
    if (!Array.isArray(balances) || balances.length > MAX_ASSETS) {
        return fail('malformed asset balances');
    }
    return {
        merkleRoot,
        commitmentCount: count(
            Reflect.get(raw, 'commitment_count'),
            'a malformed commitment count'
        ),
        nullifierCount: count(Reflect.get(raw, 'nullifier_count'), 'a malformed nullifier count'),
        totalBalance: amount(Reflect.get(raw, 'total_balance'), 'a malformed total balance'),
        assetBalances: balances.map((entry: unknown) => {
            const e: object = entry && typeof entry === 'object' ? entry : {};
            const assetId = count(Reflect.get(e, 'asset_id'), 'a malformed asset id');
            if (assetId > 0xffff_ffff) fail('a malformed asset id');
            return {
                assetId,
                balance: amount(Reflect.get(e, 'balance'), 'a malformed asset balance'),
            };
        }),
        treeDepth: MERKLE_DEPTH,
    };
}
