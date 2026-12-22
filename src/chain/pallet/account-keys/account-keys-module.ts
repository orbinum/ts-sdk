import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import type { SubmitOptions } from '../../tx';
import { bindKey } from './bind-key';
import { classicalSignatures } from './classical-signatures';
import { getAccountKey } from './get-account-key';
import { isClassicalLocked } from './is-classical-locked';
import { lockClassical } from './lock-classical';
import type { KeyRotation } from './key-rotation';
import { rotateKey } from './rotate-key';
import { rotationNonce } from './rotation-nonce';

/** The `AccountKeys` pallet bound to one client: a facade over `getAccountKey`, `isClassicalLocked`, `classicalSignatures`, `bindKey`, `rotationNonce`, `rotateKey` and `lockClassical`. */
export class AccountKeysModule {
    constructor(private readonly substrate: SubstrateClient) {}

    key(account: string) {
        return getAccountKey(this.substrate, account);
    }

    isLocked(account: string) {
        return isClassicalLocked(this.substrate, account);
    }

    lockClassical(signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return lockClassical(this.substrate, signer, options);
    }

    classicalSignatures() {
        return classicalSignatures(this.substrate);
    }

    bindKey(
        publicKey: Uint8Array,
        proof: Uint8Array,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return bindKey(this.substrate, publicKey, proof, signer, options);
    }

    rotationNonce(account: string): Promise<number> {
        return rotationNonce(this.substrate, account);
    }

    rotateKey(
        rotation: KeyRotation,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return rotateKey(this.substrate, rotation, signer, options);
    }
}
