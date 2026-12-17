import { hexToBigint } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';
import type { EvmGasEstimateParams } from '../evm-gas-estimate-params';

/** A transaction's gas, in GAS UNITS, not wei: multiply by the gas price for a cost. */
export async function estimateEvmGas(
    evm: RpcRequester,
    params: EvmGasEstimateParams
): Promise<bigint> {
    return hexToBigint(await evm.request<string>('eth_estimateGas', [params]));
}
