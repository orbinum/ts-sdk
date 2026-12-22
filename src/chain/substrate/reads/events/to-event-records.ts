import type { EventRecord } from '../../types';
import { buildDataProxy } from './build-data-proxy';

/**
 * `EventRecord`s from the decoded `System.Events` storage: a section/method pair, the
 * extrinsic it belongs to, and a `data` view. An entry that does not fit is skipped.
 *
 * SAFETY: decoded `System.Events` entries have this shape by the runtime's metadata; an
 * entry that does not throws inside the `try` (reading a field of an absent object) and is
 * skipped.
 *
 * SAFETY: an `ApplyExtrinsic` phase always carries the extrinsic's `u32` index as its
 * value, so its value is a number whenever it is read.
 */
export function toEventRecords(decoded: unknown[]): EventRecord[] {
    return decoded.flatMap((e) => {
        try {
            const raw = e as {
                phase: { type: string; value?: number };
                event: { type: string; value: { type: string; value: unknown } };
            };
            const isApply = raw.phase.type === 'ApplyExtrinsic';
            const extIdx = isApply ? (raw.phase.value as number) : 0;
            const section = raw.event.type.charAt(0).toLowerCase() + raw.event.type.slice(1);
            const method = raw.event.value.type;

            const record: EventRecord = {
                phase: {
                    isApplyExtrinsic: isApply,
                    asApplyExtrinsic: {
                        eq: (n: number) => n === extIdx,
                        toString: () => String(extIdx),
                        toNumber: () => extIdx,
                    },
                },
                event: {
                    section,
                    method,
                    data: buildDataProxy(raw.event.value.value),
                },
            };
            return [record];
        } catch {
            return [];
        }
    });
}
