import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import { readIsPoolMember } from '../../../pools/storage';
import { signerAccount } from '../../../../shared';

/** Refuses a `bond` from a nomination-pool member: the chain keeps the two apart (`Restricted`). */
export async function refuseIfPoolMember(
    substrate: SubstrateClient,
    signer: SubstrateSigner
): Promise<void> {
    const who = signerAccount(signer);
    if (who && (await readIsPoolMember(substrate, who))) {
        throw new ProtocolRefusal(
            'bond',
            'InNominationPool',
            'bond: the account is in a nomination pool; leave it first'
        );
    }
}
