import { decodeAbiAddressWord as addressOf, decodeAbiUint } from '../abi-words';
import { ERC_EVENT_TOPICS } from '../erc-event-topics';
import type { DecodedTokenTransfer } from './decoded-token-transfer';
import type { EvmLogLike } from './evm-log-like';

/**
 * The token transfers one log records: one for `Transfer` (ERC-20 with 3 topics,
 * ERC-721 with 4) and `TransferSingle`, one per id for `TransferBatch` (at most
 * `MAX_BATCH`, read only from arrays the log's data actually holds). Empty for any
 * other log, or a malformed one: a log comes from any contract, so nothing in it is
 * trusted, and a reply that is not strings is empty too, never a throw.
 */
const words = (data: string): string[] => {
    const clean = data.startsWith('0x') ? data.slice(2) : data;
    const out: string[] = [];
    for (let i = 0; i + 64 <= clean.length; i += 64) out.push(clean.slice(i, i + 64));
    return out;
};

const word = (w: string | undefined) => (w === undefined ? null : BigInt(`0x${w}`));

const MAX_BATCH = 1024;

const offsetIndex = (w: string[], at: number): number | null => {
    const offset = word(w[at]);
    if (offset === null || offset % 32n !== 0n || offset / 32n >= BigInt(w.length)) return null;
    return Number(offset / 32n);
};

function batchOf(w: string[]): { ids: bigint[]; values: bigint[] } | null {
    const ids = offsetIndex(w, 0);
    const values = offsetIndex(w, 1);
    if (ids === null || values === null || ids < 2 || values < 2 || ids === values) return null;
    const count = word(w[ids]);
    if (count === null || count !== word(w[values]) || count > BigInt(MAX_BATCH)) return null;
    const n = Number(count);
    if (ids + n >= w.length || values + n >= w.length) return null;
    if (!(ids + n < values || values + n < ids)) return null;
    const read = (start: number) => w.slice(start + 1, start + 1 + n).map((x) => BigInt(`0x${x}`));
    return { ids: read(ids), values: read(values) };
}

export function decodeTokenTransfers(log: EvmLogLike): DecodedTokenTransfer[] {
    try {
        const token = log.address.toLowerCase();
        const [t0, t1, t2, t3] = log.topics.map((t) => t.toLowerCase());
        if (t0 === ERC_EVENT_TOPICS.Transfer && log.topics.length === 3) {
            const amount = decodeAbiUint(log.data);
            return [
                {
                    token,
                    standard: 'erc20',
                    from: addressOf(t1),
                    to: addressOf(t2),
                    amount,
                    tokenId: null,
                },
            ];
        }
        if (t0 === ERC_EVENT_TOPICS.Transfer && log.topics.length === 4) {
            return [
                {
                    token,
                    standard: 'erc721',
                    from: addressOf(t1),
                    to: addressOf(t2),
                    amount: 1n,
                    tokenId: decodeAbiUint(t3),
                },
            ];
        }
        if (log.topics.length !== 4) return [];
        const from = addressOf(t2);
        const to = addressOf(t3);
        const w = words(log.data);
        if (t0 === ERC_EVENT_TOPICS.TransferSingle) {
            const [id, value] = [word(w[0]), word(w[1])];
            if (id === null || value === null) return [];
            return [{ token, standard: 'erc1155', from, to, amount: value, tokenId: id }];
        }
        if (t0 === ERC_EVENT_TOPICS.TransferBatch) {
            const batch = batchOf(w);
            if (!batch) return [];
            return batch.ids.map((tokenId, i) => ({
                token,
                standard: 'erc1155' as const,
                from,
                to,
                amount: batch.values[i]!,
                tokenId,
            }));
        }
    } catch {
        return [];
    }
    return [];
}
