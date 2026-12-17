import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { SessionKeysWithProof } from '../../types';
import { setKeysCallArgs } from '../args';
import { submitStakingCall } from '../submit-staking-call';

/** `session.setKeys` with keys and proof from `OperatorNode.rotateKeysWithOwner`. */
export function setKeys(
    substrate: SubstrateClient,
    keys: SessionKeysWithProof,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitStakingCall(
        substrate,
        'Session',
        'set_keys',
        setKeysCallArgs(keys),
        signer,
        options
    );
}
