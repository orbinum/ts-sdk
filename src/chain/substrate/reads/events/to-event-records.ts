import type { EventRecord } from '../../types';
import { buildDataProxy } from './build-data-proxy';

/**
 * `EventRecord`s from the decoded `System.Events` storage: a section/method pair, the
 * extrinsic it belongs to, and a `data` view. An entry that does not fit is skipped.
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
