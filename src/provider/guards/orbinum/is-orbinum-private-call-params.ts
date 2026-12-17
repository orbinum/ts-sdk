import { PRIVATE_CALL_MAX_INPUT, PRIVATE_CALL_MAX_STEPS } from '../../../protocol';
import type { OrbinumPrivateCallParams, OrbinumPrivateCallStep } from '../../orbinum';
import { isEvmAddressShape } from '../values';
import { isHexData } from '../values';
import { isPlanckString } from '../values';
import { isRecord } from '../values';

/**
 * Within the runtime's bounds: 1 to 8 steps, 16 KiB of calldata each, the steps'
 * values no more than `amount`, and `account`, if given, an EVM address with a
 * `minReturn` of at least 1 (a call from an earlier account must mint, or the wallet
 * cannot recover its output key). The chain would refuse the rest after taking the fee,
 * so a dapp learns it here instead.
 * Every slot is read by index, so a sparse array (whose holes `every` would skip) is
 * refused.
 */
export function isOrbinumPrivateCallParams(value: unknown): value is OrbinumPrivateCallParams {
    if (!isRecord(value)) return false;
    const { steps, amount, minReturn, account } = value;
    if (!isPlanckString(amount) || amount === '0' || !isPlanckString(minReturn)) return false;
    if (account !== undefined && (!isEvmAddressShape(account) || minReturn === '0')) return false;
    if (!Array.isArray(steps) || steps.length === 0 || steps.length > PRIVATE_CALL_MAX_STEPS) {
        return false;
    }
    let sent = 0n;
    for (let i = 0; i < steps.length; i++) {
        const step: unknown = steps[i];
        if (!isStep(step)) return false;
        sent += BigInt(step.value);
    }
    return sent <= BigInt(amount);
}

function isStep(value: unknown): value is OrbinumPrivateCallStep {
    return (
        isRecord(value) &&
        isEvmAddressShape(value['target']) &&
        isHexData(value['input'], PRIVATE_CALL_MAX_INPUT) &&
        isPlanckString(value['value'])
    );
}
