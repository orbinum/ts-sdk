import type { KnownPrecompileInfo } from '../types';

/**
 * Every known Orbinum EVM precompile, keyed by lowercase address: the Ethereum
 * standard ones (EIP), Frontier's non-standard ones, and Orbinum's own.
 */
export const KNOWN_PRECOMPILES: Record<string, KnownPrecompileInfo> = {
    '0x0000000000000000000000000000000000000001': {
        name: 'ECRecover',
        functions: { '00000000': 'ecrecover(bytes32,uint8,bytes32,bytes32)' },
    },
    '0x0000000000000000000000000000000000000002': {
        name: 'SHA256',
        functions: {},
    },
    '0x0000000000000000000000000000000000000003': {
        name: 'RIPEMD160',
        functions: {},
    },
    '0x0000000000000000000000000000000000000004': {
        name: 'Identity',
        functions: {},
    },
    '0x0000000000000000000000000000000000000005': {
        name: 'ModExp',
        functions: {},
    },
    '0x0000000000000000000000000000000000000009': {
        name: 'Blake2F',
        functions: {},
    },
    '0x0000000000000000000000000000000000000400': {
        name: 'SHA3FIPS256',
        functions: {},
    },
    '0x0000000000000000000000000000000000000401': {
        name: 'ECRecoverPublicKey',
        functions: {},
    },
    '0x0000000000000000000000000000000000000402': {
        name: 'Curve25519Add',
        functions: {},
    },
    '0x0000000000000000000000000000000000000403': {
        name: 'Curve25519ScalarMul',
        functions: {},
    },
    '0x0000000000000000000000000000000000000802': {
        name: 'Balances',
        functions: {
            '6a467394': 'transfer(bytes32,uint256)',
            ac6ac4c4: 'transferKeepAlive(bytes32,uint256)',
        },
    },
};
