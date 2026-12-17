import type { PrivateCallStep } from '../../../protocol';
import type { RpcRequester } from '../../rpc';
import { balanceWithAmount } from './balance-with-amount';
import { callFromAccount } from './call-from-account';
import { errorMessage } from './error-message';
import type { PrivateCallStepResult } from './private-call-step-result';

/** Calls each step from the call `account`, holding `amount` on top of its balance. */
export async function simulatePrivateCall(
    evm: RpcRequester,
    account: string,
    steps: readonly PrivateCallStep[],
    amount: bigint
): Promise<PrivateCallStepResult[]> {
    const balance = await balanceWithAmount(evm, account, amount);
    return Promise.all(
        steps.map(async (step): Promise<PrivateCallStepResult> => {
            try {
                return {
                    ok: true,
                    returnData: await callFromAccount(evm, account, step, balance),
                };
            } catch (e) {
                return { ok: false, error: errorMessage(e) };
            }
        })
    );
}
