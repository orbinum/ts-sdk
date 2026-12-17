import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { assertExpectedGenesis } from '../../substrate/text-signature/payload/assert-expected-genesis';

/**
 * `signer`, refusing before it signs any transaction whose target chain is not `expected`
 * (its genesis hash, any letter case): a node that changed chains under a running session
 * (a testnet reset, a reconnect to another network) never gets a signature valid there.
 * Its `publicKey` and `signBytes` are `signer`'s own.
 */
export function genesisGuarded(signer: SubstrateSigner, expected: string): SubstrateSigner {
    const guarded = ((...args: Parameters<SubstrateSigner>) => {
        assertExpectedGenesis(args[0].context.genesisHash, expected);
        return signer(...args);
    }) as SubstrateSigner;
    return Object.assign(guarded, signer);
}
