import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { signerAccount } from '../../../../shared';
import { readStakingAccount } from '../../storage';
import { amountCallArgs } from '../args';
import { refuseBelowBondFloor } from '../guards';
import { submitStakingCall } from '../submit-staking-call';

/**
 * Bonds again up to `value` of the funds still unlocking. Refused before signing when
 * the bond would still be below both role minimums (`InsufficientBond`, after the fee).
 */
export function rebond(
    substrate: SubstrateClient,
    value: bigint,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = amountCallArgs(value, 'rebond');
    const who = signerAccount(signer);
    const check = who
        ? readStakingAccount(substrate, who).then(({ ledger }) => {
              if (!ledger) return;
              const unlocking = ledger.unlocking.reduce((sum, c) => sum + c.value, 0n);
              const back = value < unlocking ? value : unlocking;
              return refuseBelowBondFloor(substrate, back, ledger.active, 'rebond.value');
          })
        : Promise.resolve();
    return check.then(() =>
        submitStakingCall(substrate, 'Staking', 'rebond', args, signer, options)
    );
}
