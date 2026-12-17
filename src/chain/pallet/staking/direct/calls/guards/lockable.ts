import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { UnsafeTx } from '../../../../../tx';
import { signerAccount } from '../../../../shared';
import { readFreeBalance } from '../../storage';

/** What staking would lock of `value`: at most the signer's free balance after the fee of `tx`. */
export async function lockable(
    substrate: SubstrateClient,
    value: bigint,
    tx: UnsafeTx,
    signer: SubstrateSigner
): Promise<bigint> {
    const who = signerAccount(signer);
    if (!who) return value;
    const [free, fee] = await Promise.all([
        readFreeBalance(substrate, who),
        tx.getEstimatedFees?.(signer).catch(() => 0n) ?? Promise.resolve(0n),
    ]);
    const left = free > fee ? free - fee : 0n;
    return value < left ? value : left;
}
