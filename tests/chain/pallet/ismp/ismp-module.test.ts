import { describe, expect, it } from 'vitest';
import { IsmpModule } from '../../../../src/chain/pallet/ismp';
import type { SubstrateClient } from '../../../../src/chain/substrate/client';

/**
 * The `ismp_*` RPCs as `IsmpModule` sends and reads them: the channel query shape, the
 * per-commitment wrapping, keys as byte arrays, and null (never a throw) for the reads
 * the node answers with an error when the state is absent.
 */
const QUERY = { stateId: 'KUSAMA-4009', consensusStateId: 'PAS0' };
const CHANNEL = { state_id: 'KUSAMA-4009', consensus_state_id: 'PAS0' };

function ismp(answers: Record<string, (params: unknown[]) => unknown>) {
    const sent: [string, unknown[]][] = [];
    const substrate = {
        request: async (method: string, params: unknown[]) => {
            sent.push([method, params]);
            const answer = answers[method];
            if (!answer) throw new Error('RPC error 9876');
            return answer(params);
        },
    } as unknown as SubstrateClient;
    return { module: new IsmpModule(substrate), sent };
}

describe('channel heights', () => {
    it('reads the latest height and challenge period as bigints', async () => {
        const { module, sent } = ismp({
            ismp_queryStateMachineLatestHeight: () => 1234,
            ismp_queryChallengePeriod: () => '0',
        });
        expect(await module.latestHeight(QUERY)).toBe(1234n);
        expect(await module.challengePeriod(QUERY)).toBe(0n);
        expect(sent.map(([, p]) => p)).toEqual([[CHANNEL], [CHANNEL]]);
        expect(await module.channelHeight(QUERY)).toEqual({ ...QUERY, latestHeight: 1234n });
    });

    it('is null, not a throw, for a channel the node does not know', async () => {
        const { module } = ismp({});
        expect(await module.latestHeight(QUERY)).toBeNull();
        expect(await module.challengePeriod(QUERY)).toBeNull();
        expect(await module.channelHeight(QUERY)).toBeNull();
    });
});

describe('requests, responses and events', () => {
    it('wraps each commitment, and asks nothing for none', async () => {
        const { module, sent } = ismp({
            ismp_queryRequests: () => [{ Post: { nonce: 1 } }],
            ismp_queryResponses: () => [],
            ismp_queryEvents: () => ({ '0xb1': [] }),
        });
        expect(await module.requests([])).toEqual([]);
        expect(await module.responses([])).toEqual([]);
        expect(sent).toEqual([]);
        expect(await module.requests(['0xc1', '0xc2'])).toEqual([{ Post: { nonce: 1 } }]);
        expect(sent.at(-1)).toEqual([
            'ismp_queryRequests',
            [[{ commitment: '0xc1' }, { commitment: '0xc2' }]],
        ]);
        await module.responses(['0xc3']);
        expect(sent.at(-1)).toEqual(['ismp_queryResponses', [[{ commitment: '0xc3' }]]]);
        expect(await module.events(1, 2)).toEqual({ '0xb1': [] });
        expect(sent.at(-1)).toEqual(['ismp_queryEvents', [1, 2]]);
    });
});

describe('event range', () => {
    it('asks in spans of at most 1000 blocks and merges the maps', async () => {
        const { module, sent } = ismp({
            ismp_queryEvents: (params) => ({ [`0x${String(params[0])}`]: [params[1]] }),
        });
        const events = await module.events(10, 2509);
        expect(sent.map(([, params]) => params)).toEqual([
            [10, 1009],
            [1010, 2009],
            [2010, 2509],
        ]);
        expect(Object.keys(events)).toEqual(['0x10', '0x1010', '0x2010']);
    });

    it('refuses a reversed, fractional or too-wide range before asking', async () => {
        const { module, sent } = ismp({});
        for (const [from, to] of [
            [5, 4],
            [1.5, 3],
            [-1, 3],
            [0, 100_000],
        ] as const) {
            await expect(module.events(from, to)).rejects.toThrow(RangeError);
        }
        expect(sent).toEqual([]);
    });

    it('refuses an answer that is not a map of arrays', async () => {
        const { module } = ismp({ ismp_queryEvents: () => ({ '0xb1': 'x' }) });
        await expect(module.events(1, 2)).rejects.toThrow('malformed');
    });
});

describe('child trie proofs', () => {
    it('sends keys as byte arrays and returns the raw proof bytes', async () => {
        const { module, sent } = ismp({
            ismp_queryChildTrieProof: ([height]) =>
                height === 1 ? { proof: [1, 2, 3] } : { proof: '0x0405' },
        });
        expect(await module.childTrieProof(1, ['0x0a0b'])).toEqual(Uint8Array.from([1, 2, 3]));
        expect(sent[0]).toEqual(['ismp_queryChildTrieProof', [1, [[10, 11]]]]);
        expect(await module.childTrieProof(2, [])).toEqual(Uint8Array.from([4, 5]));
    });

    it('is null when the node holds no state at that height', async () => {
        expect(await ismp({}).module.childTrieProof(1, ['0x00'])).toBeNull();
    });
});
