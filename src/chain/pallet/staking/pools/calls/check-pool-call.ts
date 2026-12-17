import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { ProtocolRefusal } from '../../../../refusal';
import type { SubstrateClient } from '../../../../substrate/client';
import { signerAccount } from '../../../shared';
import type { CommissionContext } from '../commission';
import { readCommissionContext } from '../storage';
import type { CommissionRefusal } from '../types';

/** Throws what the chain would refuse pool `id`'s root call `where` with, before signing: no such pool, or `refusal`'s reason. */
export async function checkPoolCall(
    substrate: SubstrateClient,
    where: string,
    id: number,
    signer: SubstrateSigner,
    refusal: (ctx: CommissionContext, who: string | null) => CommissionRefusal | null
): Promise<void> {
    const ctx = await readCommissionContext(substrate, id);
    if (!ctx) {
        throw new ProtocolRefusal(where, 'NoSuchPool', `${where}: no pool ${id}`, {
            poolId: id,
        });
    }
    const reason = refusal(ctx, signerAccount(signer));
    if (reason)
        throw new ProtocolRefusal(where, reason, `${where}: ${reason}`, {
            poolId: id,
        });
}
