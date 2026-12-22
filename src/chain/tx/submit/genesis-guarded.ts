import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { assertTextForChain } from '../../substrate/text-signature/message/assert-text-for-chain';
import { assertExpectedGenesis } from '../../substrate/text-signature/payload/assert-expected-genesis';

/**
 * `signer`, refusing before it signs any transaction whose target chain is not `expected`
 * (its genesis hash, any letter case): a node that changed chains under a running session
 * (a testnet reset, a reconnect to another network) never gets a signature valid there.
 * Its `publicKey` and `signBytes` are `signer`'s own; a `signTransactionText` it carries
 * signs only a transaction text whose `chain:` line names `expected`.
 */
export function genesisGuarded(signer: SubstrateSigner, expected: string): SubstrateSigner {
    const guarded = ((...args: Parameters<SubstrateSigner>) => {
        assertExpectedGenesis(args[0].context.genesisHash, expected);
        return signer(...args);
    }) as SubstrateSigner;
    const own = (signer as { signTransactionText?: unknown }).signTransactionText;
    const signTransactionText =
        typeof own === 'function'
            ? async (bytes: Uint8Array) => {
                  assertTextForChain(bytes, expected);
                  return (own as (b: Uint8Array) => Promise<Uint8Array>).call(signer, bytes);
              }
            : undefined;
    return Object.assign(guarded, signer, signTransactionText ? { signTransactionText } : {});
}
