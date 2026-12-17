import type { FieldGet } from '../../field-get';

/** System event data by name, for event `e` (lowercase, no underscores); null for another. */
export function systemEvents(e: string, get: FieldGet): Record<string, unknown> | null {
    if (e === 'extrinsicsuccess') return { dispatch_info: get(0, 'dispatch_info') };
    if (e === 'extrinsicfailed') {
        return {
            dispatch_error: get(0, 'dispatch_error'),
            dispatch_info: get(1, 'dispatch_info'),
        };
    }
    if (e === 'newaccount' || e === 'killedaccount') return { account: get(0, 'account') };
    if (e === 'remarked') return { sender: get(0, 'sender'), hash: get(1, 'hash') };
    if (e === 'upgradeauthorized') {
        return {
            code_hash: get(0, 'code_hash'),
            check_version: get(1, 'check_version'),
        };
    }
    if (e === 'rejectedinvalidauthorizedupgrade') {
        return { code_hash: get(0, 'code_hash'), error: get(1, 'error') };
    }
    return null;
}
