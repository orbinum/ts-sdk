import { PRIVATE_CALL_MAX_GAS, privateCallIntrinsicGas } from '../../../protocol';
import type { PrivateCallStep } from '../../../protocol';
import type { RpcRequester } from '../../rpc';
import { callFromAccount } from './call-from-account';
import { errorMessage } from './error-message';
import type { PrivateCallStepGas } from './private-call-step-gas';

/**
 * The least gas `step` succeeds with, called from `account` holding `balance`: a search
 * over `eth_call`'s gas (`low` always fails, below the intrinsic gas; `high` succeeds)
 * until within 1/64 above the least, or the error it fails with at the most gas.
 */
export async function leastStepGas(
    evm: RpcRequester,
    account: string,
    step: PrivateCallStep,
    balance: bigint
): Promise<PrivateCallStepGas> {
    try {
        await callFromAccount(evm, account, step, balance, PRIVATE_CALL_MAX_GAS);
    } catch (e) {
        return { ok: false, error: errorMessage(e) };
    }
    let low = privateCallIntrinsicGas([step]) - 1n;
    let high = PRIVATE_CALL_MAX_GAS;
    while (high - low > high / 64n) {
        const mid = (low + high) / 2n;
        try {
            await callFromAccount(evm, account, step, balance, mid);
            high = mid;
        } catch {
            low = mid;
        }
    }
    return { ok: true, gas: high };
}
