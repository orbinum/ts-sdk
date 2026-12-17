import { describe, expect, expectTypeOf, it } from 'vitest';
import {
    EVENT_FIELDS_SPEC,
    eventFieldNames,
    type EventFields,
    type EventFieldName,
} from '../../../src/chain/runtime';
import { MIN_SPEC_VERSION } from '../../../src/chain/client/runtime-guard';

/** Tests for runtime event fields. */
describe('runtime event fields', () => {
    it('are read from a runtime this SDK supports', () => {
        expect(EVENT_FIELDS_SPEC).toBeGreaterThanOrEqual(MIN_SPEC_VERSION);
    });

    it('name each event’s fields as the metadata does', () => {
        expect(eventFieldNames('PrivateStaking', 'Entered')).toEqual([
            'pool_id',
            'value',
            'era',
            'hidden',
        ]);
        expect(eventFieldNames('ShieldedPool', 'Shielded')).toContain('leaf_index');
        expect(eventFieldNames('Nope', 'Entered')).toBeUndefined();
    });

    it('type a field read by name', () => {
        expectTypeOf<EventFieldName<'PrivateStaking', 'Exited'>>().toEqualTypeOf<
            'pool_id' | 'shares' | 'value' | 'unlock_era' | 'hidden'
        >();
        expectTypeOf<EventFields<'PrivateStaking', 'PoolClosed'>>().toEqualTypeOf<{
            readonly pool_id?: unknown;
        }>();
    });
});
