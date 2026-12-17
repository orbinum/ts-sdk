import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import type { SubmitOptions } from '../../tx';
import { evmCall } from './evm-call';
import { evmCreate } from './evm-create';
import type { EvmGas } from './evm-gas';

/** The `EVM` pallet bound to one client: a facade over `evmCall` and `evmCreate`. */
export class EvmPalletModule {
    constructor(private readonly substrate: SubstrateClient) {}

    call(
        params: {
            source: string;
            target: string;
            input?: Uint8Array | undefined;
        } & EvmGas,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return evmCall(this.substrate, params, signer, options);
    }

    create(
        params: { source: string; init: Uint8Array } & EvmGas,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return evmCreate(this.substrate, params, signer, options);
    }
}
