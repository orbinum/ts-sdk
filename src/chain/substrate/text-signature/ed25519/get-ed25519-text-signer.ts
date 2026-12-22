import { getSs58AddressInfo } from 'polkadot-api';
import { getTxCreatorFromPjs } from 'polkadot-api/pjs-signer';
import type { SignRaw } from 'polkadot-api/pjs-signer';
import { fromHex, toHex } from '../../../../foundation';
import { assertTextForChain, refuseTransactionText } from '../message';
import type { SignEd25519 } from './sign-ed25519';
import { textSignPayload } from './text-sign-payload';

/**
 * The `SubstrateSigner` of an ed25519 account. polkadot-api's pjs creator does the rest
 * (nonce, mortality, tip, fee estimation, assembling the extrinsic), and the signature
 * it gets back becomes the extrinsic's signature byte for byte, tag included. It is
 * built per transaction so its `signPayload` names calls from that transaction's
 * runtime metadata. Every submit through `OrbinumClient` holds it to the client's chain;
 * a signer handed to anything else must be given `expectedGenesis`, which refuses,
 * unsigned, a transaction a node built for another chain. Its `signBytes` signs raw bytes, but never a transaction
 * text (`refuseTransactionText`): that signature would be the transaction.
 * `signTransactionText` signs only a transaction text, and, given `expectedGenesis`, only
 * one whose `chain:` line names it (`genesisGuarded` holds it to the client's chain too), for an app that wraps this signer
 * in its own to show the text while the account's wallet asks (the wrapper renders it
 * from the payload, so it is the transaction being signed).
 *
 * SAFETY: `creator` forwards every call to a pjs creator built for the same key and
 * signature type, and gets `publicKey` and `signBytes` beside it; only the optional `asset`
 * option, which this chain's `ChargeAssetTxPayment` never takes, keeps the compiler from
 * seeing the two as one type.
 */
type Ed25519TextSigner = ReturnType<typeof getTxCreatorFromPjs> & {
    signTransactionText: SignEd25519;
};

export function getEd25519TextSigner(
    address: string,
    sign: SignEd25519,
    options: { expectedGenesis?: string } = {}
): Ed25519TextSigner {
    const info = getSs58AddressInfo(address);
    if (!info.isValid) throw new Error(`Not an SS58 address: ${address}`);
    const { publicKey } = info;
    const signBytes: SignEd25519 = async (bytes) => {
        refuseTransactionText(bytes);
        return sign(bytes);
    };
    const signRaw: SignRaw = async ({ data }) => ({
        id: 0,
        signature: toHex(await signBytes(fromHex(data))),
    });
    const creator = (...args: Parameters<Ed25519TextSigner>) =>
        getTxCreatorFromPjs(
            address,
            textSignPayload(args[0].context.metadata, publicKey, sign, options.expectedGenesis),
            signRaw,
            'ed25519'
        )(...args);
    const signTransactionText: SignEd25519 = async (bytes) => {
        assertTextForChain(bytes, options.expectedGenesis);
        return sign(bytes);
    };
    return Object.assign(creator, {
        publicKey,
        signBytes,
        signTransactionText,
    }) as Ed25519TextSigner;
}
