import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { applySlashCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Applies `member`'s pending share of a pool slash. Anyone may call it. */
export function applySlash(
    substrate: SubstrateClient,
    member: string,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'apply_slash', applySlashCallArgs(member), signer, options);
}
