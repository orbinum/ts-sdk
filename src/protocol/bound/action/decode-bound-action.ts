import { readVariant } from '../fields';
import { readPrivateCallRequest } from '../private-call';
import { readPrivateStaking } from '../private-staking';
import type { BoundAction } from './bound-action';
import { checkBoundAction } from './check-bound-action';

/**
 * A bound spend's `action` argument read back, as PAPI decodes it or as its JSON
 * (bytes as hex, amounts as decimal text), or null when it is not a valid `BoundAction`.
 */
export function decodeBoundAction(raw: unknown): BoundAction | null {
    const outer = readVariant(raw);
    let action: BoundAction | null = null;
    if (outer?.type === 'PrivateStaking') {
        const value = readPrivateStaking(outer.value);
        action = value && { type: 'PrivateStaking', value };
    } else if (outer?.type === 'PrivateCall') {
        const value = readPrivateCallRequest(outer.value);
        action = value && { type: 'PrivateCall', value };
    }
    if (!action) return null;
    try {
        return checkBoundAction(action);
    } catch {
        return null;
    }
}
