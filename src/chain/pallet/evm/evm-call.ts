import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../tx';
import type { SubmitOptions } from '../../tx';
import { evmAddressArg } from './evm-address-arg';
import type { EvmGas } from './evm-gas';
import { evmGasArgs } from './evm-gas-args';

/**
 * Calls `target` on the EVM as `source` through a signed extrinsic (`EVM.call`), not an
 * Ethereum transaction. The extrinsic is signed for `source`'s account
 * (`[source ‖ 0x00×12]`), so any key that signs for it works: a post-quantum one
 * included, for an account that bound one or was born post-quantum. The contract sees
 * `source` as `msg.sender`. Gas is paid from `source` at `maxFeePerGas`; a call that
 * reverts still pays its gas and comes back not ok, its error `EVM.ExecutedFailed`.
 */
export function evmCall(
    substrate: SubstrateClient,
    params: {
        source: string;
        target: string;
        input?: Uint8Array | undefined;
    } & EvmGas,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = {
        source: evmAddressArg(params.source, 'evm.call.source'),
        target: evmAddressArg(params.target, 'evm.call.target'),
        input: params.input ?? new Uint8Array(),
        ...evmGasArgs(params, 'evm.call'),
    };
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'EVM', 'call'), args);
    return substrate.submitSigned(tx, signer, options);
}
