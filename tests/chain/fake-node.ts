import type { SubstrateClient } from '../../src/chain/substrate/client';
import { fakeSubmitSigned } from '../helpers/fake-submit-signed';

/**
 * A node answering PAPI's untyped API from tables keyed `Pallet.Item`: `query` values
 * (a value, or a function of the keys) for `getValue`, `entries` for `getEntries`,
 * `constants` and runtime `apis` (`Api.method`). A read with no answer throws, naming
 * it, so a test states every read the code makes. Transactions are recorded in `sent`
 * (`Pallet.call` and the args) and finalize `ok`; `signer` has a 32-byte key, so
 * `signerAccount` reads it as the account `signerAddress`.
 *
 * `fakeSigner`: a signer whose 32-byte key is account `0x01…01`.
 */
type Answer = unknown | ((...args: unknown[]) => unknown);

export function fakeNode(tables: {
    query?: Record<string, Answer>;
    entries?: Record<string, Answer>;
    constants?: Record<string, Answer>;
    apis?: Record<string, Answer>;
    txOk?: boolean;
}) {
    const sent: { call: string; args: unknown }[] = [];
    const answer = (table: Record<string, Answer> | undefined, key: string, args: unknown[]) => {
        if (!table || !(key in table)) throw new Error(`fakeNode: no answer for ${key}`);
        const value = table[key];
        return typeof value === 'function'
            ? (value as (...a: unknown[]) => unknown)(...args)
            : value;
    };
    const keysOf = (args: unknown[]) =>
        args.filter((a) => !(a && typeof a === 'object' && 'at' in (a as object)));
    const palletProxy = (build: (pallet: string, item: string) => unknown) =>
        new Proxy(
            {},
            {
                get: (_, pallet: string) =>
                    new Proxy({}, { get: (__, item: string) => build(pallet, item) }),
            }
        );
    const unsafe = {
        query: palletProxy((pallet, item) => ({
            getValue: async (...args: unknown[]) =>
                answer(tables.query, `${pallet}.${item}`, keysOf(args)),
            getEntries: async (...args: unknown[]) =>
                answer(tables.entries, `${pallet}.${item}`, keysOf(args)),
        })),
        constants: palletProxy(
            (pallet, item) => async () => answer(tables.constants, `${pallet}.${item}`, [])
        ),
        apis: palletProxy(
            (api, method) =>
                async (...args: unknown[]) =>
                    answer(tables.apis, `${api}.${method}`, keysOf(args))
        ),
        tx: palletProxy((pallet, call) => (args: unknown) => ({
            decodedCall: { type: pallet, value: { type: call, value: args } },
            createAndSubmit: async () => {
                sent.push({ call: `${pallet}.${call}`, args });
                return {
                    txHash: '0x01',
                    block: { hash: '0x02', number: 7 },
                    ok: tables.txOk ?? true,
                    events: [],
                    dispatchError: { type: 'Other', value: undefined },
                };
            },
        })),
    };
    const substrate = {
        unsafe,
        trackTx: <T>(p: Promise<T>) => p,
        submitSigned: fakeSubmitSigned,
        request: async () => {
            throw new Error('fakeNode: no raw RPC');
        },
    } as unknown as SubstrateClient;
    return { substrate, sent };
}

export const fakeSigner = { publicKey: new Uint8Array(32).fill(1) } as never;
