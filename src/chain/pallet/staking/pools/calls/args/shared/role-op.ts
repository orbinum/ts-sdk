import { toSs58 } from '../../../../../shared';

/** `ConfigOp<AccountId>` as PAPI encodes it: keep (`undefined`), remove (`null`) or set. */
export function roleOp(change: string | null | undefined, where: string) {
    if (change === undefined) return { type: 'Noop', value: undefined };
    if (change === null) return { type: 'Remove', value: undefined };
    return { type: 'Set', value: toSs58(change, where) };
}
