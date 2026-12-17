import type { EvmClient } from '../../client';
import { curve25519Add, curve25519ScalarMul } from './curve25519';
import { ecRecover, ecRecoverPublicKey } from './ecdsa';
import { identity, ripemd160, sha256, sha3Fips256 } from './hash';

/** The cryptographic precompiles bound to one EVM client: a facade over the functions of the same names. */
export class CryptoPrecompiles {
    constructor(private readonly evm: EvmClient) {}

    ecRecover(hash: Uint8Array, v: 27 | 28, r: Uint8Array, s: Uint8Array): Promise<string> {
        return ecRecover(this.evm, hash, v, r, s);
    }

    ecRecoverPublicKey(
        hash: Uint8Array,
        v: 27 | 28,
        r: Uint8Array,
        s: Uint8Array
    ): Promise<Uint8Array> {
        return ecRecoverPublicKey(this.evm, hash, v, r, s);
    }

    sha256(data: Uint8Array): Promise<Uint8Array> {
        return sha256(this.evm, data);
    }

    ripemd160(data: Uint8Array): Promise<Uint8Array> {
        return ripemd160(this.evm, data);
    }

    identity(data: Uint8Array): Promise<Uint8Array> {
        return identity(this.evm, data);
    }

    sha3Fips256(data: Uint8Array): Promise<Uint8Array> {
        return sha3Fips256(this.evm, data);
    }

    curve25519Add(points: Uint8Array[]): Promise<Uint8Array> {
        return curve25519Add(this.evm, points);
    }

    curve25519ScalarMul(scalar: Uint8Array, point: Uint8Array): Promise<Uint8Array> {
        return curve25519ScalarMul(this.evm, scalar, point);
    }
}
