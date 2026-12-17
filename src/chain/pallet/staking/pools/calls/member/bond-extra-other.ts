import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { bondExtraOtherCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Restakes `member`'s pending rewards; `member` must allow it (`PermissionlessCompound`). */
export function bondExtraOther(
    substrate: SubstrateClient,
    member: string,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(
        substrate,
        'bond_extra_other',
        bondExtraOtherCallArgs(member),
        signer,
        options
    );
}
