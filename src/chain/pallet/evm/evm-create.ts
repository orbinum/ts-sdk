import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../tx';
import type { SubmitOptions } from '../../tx';
import { evmAddressArg } from './evm-address-arg';
import type { EvmGas } from './evm-gas';
import { evmGasArgs } from './evm-gas-args';

/**
 * Deploys a contract from `source` through a signed extrinsic (`EVM.create`): `init` is
 * its creation bytecode. Signed for `source`'s account like `evmCall`, so a post-quantum
 * key deploys as that address; the contract's address follows from `source` and its EVM
 * nonce, and `EVM.Created` names it. A deploy that reverts comes
 * back not ok, its error `EVM.CreatedFailed`.
 */
export function evmCreate(
    substrate: SubstrateClient,
    params: { source: string; init: Uint8Array } & EvmGas,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = {
        source: evmAddressArg(params.source, 'evm.create.source'),
        init: params.init,
        ...evmGasArgs(params, 'evm.create'),
    };
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'EVM', 'create'), args);
    return substrate.submitSigned(tx, signer, options);
}
