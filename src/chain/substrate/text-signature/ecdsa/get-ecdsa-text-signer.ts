import { getTxCreatorFromPjs } from 'polkadot-api/pjs-signer';
import type { SignRaw } from 'polkadot-api/pjs-signer';
import { evmToSubstrate, fromHex, isEvmAddress } from '../../../../foundation';
import { refuseTransactionText } from '../message';
import { ecdsaTextSignPayload } from './ecdsa-text-sign-payload';
import type { PersonalSign } from './personal-sign';

type EcdsaTextSigner = ReturnType<typeof getTxCreatorFromPjs>;

/**
 * The `SubstrateSigner` of an EVM account, for the Substrate account its address maps
 * to; polkadot-api's pjs creator does the rest (nonce, mortality, fee estimation). Its
 * `signBytes` (pjs `signRaw`) has the wallet sign arbitrary bytes with `personal_sign`,
 * except a transaction text (`refuseTransactionText`), whose signature would be the
 * transaction itself. Every submit through `OrbinumClient` holds it to the client's
 * chain; a signer handed to anything else must be given `expectedGenesis`, which refuses,
 * unsigned, a transaction a node built for another chain.
 */
export function getEcdsaTextSigner(
    evmAddress: string,
    sign: PersonalSign,
    options: { expectedGenesis?: string } = {}
): EcdsaTextSigner {
    if (!isEvmAddress(evmAddress)) throw new Error(`Not a 0x EVM address: ${evmAddress}`);
    const address = evmToSubstrate(evmAddress);
    if (!address) throw new Error(`Not an EVM address: ${evmAddress}`);
    const signRaw: SignRaw = async ({ data }) => {
        const bytes = fromHex(data);
        refuseTransactionText(bytes);
        return { id: 0, signature: await sign(bytes) };
    };
    const creator = (...args: Parameters<EcdsaTextSigner>) =>
        getTxCreatorFromPjs(
            address,
            ecdsaTextSignPayload(
                args[0].context.metadata,
                evmAddress,
                sign,
                options.expectedGenesis
            ),
            signRaw,
            'ecdsa'
        )(...args);
    const signer = getTxCreatorFromPjs(
        address,
        async () => ({ signature: '0x' }),
        signRaw,
        'ecdsa'
    );
    return Object.assign(creator, {
        publicKey: signer.publicKey,
        signBytes: signer.signBytes,
    }) as EcdsaTextSigner;
}
