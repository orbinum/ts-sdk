import type { PrivateCallStep } from '../../../protocol';
import type { RpcRequester } from '../../rpc';
import { balanceWithAmount } from './balance-with-amount';
import { leastStepGas } from './least-step-gas';
import type { PrivateCallStepGas } from './private-call-step-gas';

/**
 * The least gas each step succeeds with, called from the call `account` holding
 * `amount` on top of its balance: `eth_call` searched over its gas, since
 * `eth_estimateGas` takes no state override. The result is within 1/64 above the least
 * (a contract may need more as its gas runs low). Measure the steps with the values
 * they will send: a call that carries value costs more. `privateCallGasLimit` turns
 * the result into the call's gas limit.
 */
export async function estimatePrivateCallGas(
    evm: RpcRequester,
    account: string,
    steps: readonly PrivateCallStep[],
    amount: bigint
): Promise<PrivateCallStepGas[]> {
    const balance = await balanceWithAmount(evm, account, amount);
    return Promise.all(steps.map((step) => leastStepGas(evm, account, step, balance)));
}
