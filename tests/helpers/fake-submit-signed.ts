import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { signAndSubmitTx } from '../../src/chain/tx';
import type { SubmitOptions, UnsafeTx } from '../../src/chain/tx';

/**
 * A fake client's signed submit, held to one genesis.
 *
 * `FAKE_GENESIS`: the genesis a fake client pins.
 *
 * `fakeSubmitSigned`: `SubstrateClient.submitSigned` for a fake client, the submit held
 * to `FAKE_GENESIS`.
 */
export const FAKE_GENESIS = `0x${'11'.repeat(32)}`;

export const fakeSubmitSigned = (tx: UnsafeTx, signer: SubstrateSigner, options?: SubmitOptions) =>
    signAndSubmitTx(tx, signer, FAKE_GENESIS, options);
