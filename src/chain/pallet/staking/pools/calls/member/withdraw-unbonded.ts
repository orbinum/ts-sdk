import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { withdrawUnbondedCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Frees `member`'s chunks whose unbonding era has come. */
export function withdrawUnbonded(
    substrate: SubstrateClient,
    member: string,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(
        substrate,
        'withdraw_unbonded',
        withdrawUnbondedCallArgs(member),
        signer,
        options
    );
}
