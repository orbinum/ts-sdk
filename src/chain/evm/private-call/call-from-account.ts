import { toHex } from '../../../foundation';
import type { PrivateCallStep } from '../../../protocol';
import type { RpcRequester } from '../../rpc';

const quantity = (n: bigint) => '0x' + n.toString(16);

/**
 * `step` as an `eth_call` from `account` holding `balance` (a state override: the
 * account holds what the spend pays it on top of its own), at the latest block, with
 * `gas` if given.
 */
export function callFromAccount(
    evm: RpcRequester,
    account: string,
    step: PrivateCallStep,
    balance: bigint,
    gas?: bigint
): Promise<string> {
    const from = account.toLowerCase();
    const tx = {
        from,
        to: step.target,
        data: toHex(step.input),
        value: quantity(step.value),
        ...(gas !== undefined && { gas: quantity(gas) }),
    };
    const override = { [from]: { balance: quantity(balance) } };
    return evm.request<string>('eth_call', [tx, 'latest', override]);
}
