import type { EvmGas } from './evm-gas';
import { u256Limbs } from './u256-limbs';

/**
 * The arguments `EVM.call` and `EVM.create` share, from an `EvmGas`: U256 values as
 * limbs, an empty access list and no EIP-7702 authorizations. Throws for a gas limit that
 * is not a positive u64.
 */
export function evmGasArgs(gas: EvmGas, call: string) {
    if (gas.gasLimit <= 0n || gas.gasLimit >> 64n !== 0n) {
        throw new Error(`${call}.gasLimit: expected a positive u64, got ${gas.gasLimit}`);
    }
    return {
        value: u256Limbs(gas.value ?? 0n),
        gas_limit: gas.gasLimit,
        max_fee_per_gas: u256Limbs(gas.maxFeePerGas),
        max_priority_fee_per_gas:
            gas.maxPriorityFeePerGas === undefined
                ? undefined
                : u256Limbs(gas.maxPriorityFeePerGas),
        nonce: gas.nonce === undefined ? undefined : u256Limbs(gas.nonce),
        access_list: [],
        authorization_list: [],
    };
}
