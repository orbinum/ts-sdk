import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { SubstrateClient } from '../../../../../substrate/client';
import { signerAccount } from '../../../../shared';
import { readStakingAccount } from '../../storage';

/** The signer's active bond, or null when it is not bonded or unknown. */
export async function activeOf(
    substrate: SubstrateClient,
    signer: SubstrateSigner
): Promise<bigint | null> {
    const who = signerAccount(signer);
    if (!who) return null;
    return (await readStakingAccount(substrate, who)).ledger?.active ?? null;
}
