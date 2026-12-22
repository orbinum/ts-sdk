import type { EventRecord } from '../../substrate/types';
import { isHexOfLength } from '../../../foundation';
import { eventField, digestHex, integerOf, plain } from '../shared';
import type { PrivateCallOutcome } from './private-call-outcome';

/**
 * The first well-formed `PrivateCall.Executed` of the call `account` (`0x`, 20 bytes) among
 * `events`, as the block that ran the call reports it, or null. A block may run other
 * private calls: only the event of the caller's own account is its outcome. A reused
 * account may run twice in one block: `extrinsic`, the call's index in its block, keeps
 * only the events that extrinsic emitted.
 *
 * SAFETY: `data` is checked to be an object first, and `eventField` only reads it by key or
 * position, which any object answers (undefined when absent), so an `EventData` read as a
 * record cannot read out of shape.
 */
export function privateCallOutcome(
    events: readonly EventRecord[],
    account: string,
    extrinsic?: number
): PrivateCallOutcome | null {
    const own = typeof account === 'string' ? account.toLowerCase() : null;
    if (own === null || !isHexOfLength(own, 20)) return null;
    if (extrinsic !== undefined && !(Number.isSafeInteger(extrinsic) && extrinsic >= 0))
        return null;
    for (const record of events) {
        if (
            extrinsic !== undefined &&
            !(
                record.phase?.isApplyExtrinsic &&
                record.phase.asApplyExtrinsic.toNumber() === extrinsic
            )
        )
            continue;
        const { section, method, data } = record.event ?? {};
        if (typeof section !== 'string' || section.toLowerCase() !== 'privatecall') continue;
        if (typeof method !== 'string' || method.toLowerCase() !== 'executed') continue;
        if (!data || typeof data !== 'object') continue;
        const d = data as unknown as Record<string, unknown>;
        const rawAccount = plain(eventField(d, 0, 'account'));
        const success = plain(eventField(d, 1, 'success'));
        const gasUsed = integerOf(eventField(d, 2, 'gas_used'));
        const value = integerOf(eventField(d, 3, 'value'));
        const rawCommitment = plain(eventField(d, 4, 'commitment'));
        if (typeof rawAccount !== 'string' || rawAccount.toLowerCase() !== own) continue;
        if (typeof success !== 'boolean' || gasUsed === null || value === null) continue;
        const commitment = rawCommitment == null ? null : digestHex(rawCommitment);
        if (rawCommitment != null && commitment === null) continue;
        return { account: own, success, gasUsed, value, commitment };
    }
    return null;
}
