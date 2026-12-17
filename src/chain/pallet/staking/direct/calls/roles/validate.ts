import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import { ProtocolRefusal } from '../../../../../refusal';
import { formatPercent } from '../../../../../substrate/text-signature';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { readMaxCommission, readMinCommission } from '../../storage';
import type { ValidatorPrefs } from '../../types';
import { validateCallArgs } from '../args';
import { submitStakingCall } from '../submit-staking-call';

/**
 * Offers to validate. Refused before signing when the commission is outside the
 * on-chain floor and ceiling (`MinCommission`, `MaxCommission`), and before any fee
 * when admission fails (`candidacyRejection`).
 */
export async function validate(
    substrate: SubstrateClient,
    prefs: ValidatorPrefs,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = validateCallArgs(prefs);
    const [min, max] = await Promise.all([
        readMinCommission(substrate),
        readMaxCommission(substrate),
    ]);
    if (args.prefs.commission > max) {
        throw new ProtocolRefusal(
            'validate',
            'CommissionAboveMax',
            `validate.commission: above the ${formatPercent(max)} maximum`,
            { bound: max }
        );
    }
    if (args.prefs.commission < min) {
        throw new ProtocolRefusal(
            'validate',
            'CommissionBelowMin',
            `validate.commission: below the ${formatPercent(min)} minimum`,
            { bound: min }
        );
    }
    return submitStakingCall(substrate, 'Staking', 'validate', args, signer, options);
}
