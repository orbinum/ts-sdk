import { describe, it, expect } from 'vitest';
import { decodeAddress, encodeAddress } from '@polkadot/util-crypto';
import {
    normalizeEvmAddress,
    parseEvmAddress,
    isEvmAddress,
    evmToImplicitSubstrate,
    isImplicitEvmAccount,
    implicitSubstrateToEvm,
    isSubstrateAddress,
    isUnifiedAddress,
    substrateToEvm,
    evmToSubstrate,
    accountIdHexToSs58,
    substrateSs58ToAccountIdHex,
    addressToAccountIdHex,
} from '../../../src/foundation';

/**
 * Tests for normalizeEvmAddress, isEvmAddress, evmToImplicitSubstrate,
 * isImplicitEvmAccount, implicitSubstrateToEvm, isSubstrateAddress, isUnifiedAddress,
 * substrateToEvm, evmToSubstrate, accountIdHexToSs58, substrateSs58ToAccountIdHex,
 * addressToAccountIdHex, parseEvmAddress, un H160 se rellena
 * por el final and Solana accounts.
 */
describe('normalizeEvmAddress', () => {
    it('lowercases and keeps 0x prefix', () => {
        expect(normalizeEvmAddress('0xABCDEF1234567890abcdef1234567890ABCDEF12')).toBe(
            '0xabcdef1234567890abcdef1234567890abcdef12'
        );
    });

    it('adds 0x prefix when missing', () => {
        expect(normalizeEvmAddress('AABB')).toBe('0xaabb');
    });

    it('handles already-normalized address', () => {
        const addr = '0xabcdef1234567890abcdef1234567890abcdef12';
        expect(normalizeEvmAddress(addr)).toBe(addr);
    });
});

describe('isEvmAddress', () => {
    it('returns true for a valid lowercase EVM address', () => {
        expect(isEvmAddress('0xabcdef1234567890abcdef1234567890abcdef12')).toBe(true);
    });

    it('returns true for uppercase EVM address', () => {
        expect(isEvmAddress('0xABCDEF1234567890ABCDEF1234567890ABCDEF12')).toBe(true);
    });

    it('accepts a mixed case only when it is the EIP-55 checksum', () => {
        expect(isEvmAddress('0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed')).toBe(true);
        expect(isEvmAddress('0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359')).toBe(true);
        expect(isEvmAddress('0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD')).toBe(false);
        expect(isEvmAddress('0xAbCdEf1234567890AbCdEF1234567890aBCDeF12')).toBe(false);
    });

    it('returns false for too short', () => {
        expect(isEvmAddress('0xabc')).toBe(false);
    });

    it('returns false for too long', () => {
        expect(isEvmAddress('0x' + 'a'.repeat(42))).toBe(false);
    });

    it('returns false for missing 0x prefix', () => {
        expect(isEvmAddress('abcdef1234567890abcdef1234567890abcdef12')).toBe(false);
    });

    it('returns false for non-hex characters', () => {
        expect(isEvmAddress('0xZZZZef1234567890abcdef1234567890abcdef12')).toBe(false);
    });
});

describe('evmToImplicitSubstrate', () => {
    it('appends 24 zero hex chars (12 bytes) to the EVM address', () => {
        const evm = '0xabcdef1234567890abcdef1234567890abcdef12';
        const result = evmToImplicitSubstrate(evm);
        expect(result).toBe('0xabcdef1234567890abcdef1234567890abcdef12' + '0'.repeat(24));
    });

    it('lowercases the EVM part', () => {
        const result = evmToImplicitSubstrate('0xABCDEF1234567890ABCDEF1234567890ABCDEF12');
        expect(result.slice(2, 42)).toBe('abcdef1234567890abcdef1234567890abcdef12');
    });

    it('produces a 66-char 0x-prefixed string (32 bytes)', () => {
        const result = evmToImplicitSubstrate('0x' + 'ab'.repeat(20));
        expect(result).toHaveLength(66);
        expect(result.startsWith('0x')).toBe(true);
    });

    it('accepts address without 0x prefix', () => {
        const result = evmToImplicitSubstrate('ff' + '00'.repeat(19));
        expect(result).toBe('0x' + 'ff' + '00'.repeat(19) + '0'.repeat(24));
    });

    it('throws for wrong-length input', () => {
        expect(() => evmToImplicitSubstrate('0x1234')).toThrow(/Expected 20-byte/);
    });

    it('throws for non-hex characters', () => {
        expect(() => evmToImplicitSubstrate('0x' + 'zz'.repeat(20))).toThrow(/Expected 20-byte/);
    });
});

describe('isImplicitEvmAccount', () => {
    it('returns true when last 12 bytes are zero', () => {
        const account = '0x' + 'ab'.repeat(20) + '0'.repeat(24);
        expect(isImplicitEvmAccount(account)).toBe(true);
    });

    it('returns false when last 12 bytes are not zero', () => {
        const account = '0x' + 'ab'.repeat(20) + 'ff'.repeat(12);
        expect(isImplicitEvmAccount(account)).toBe(false);
    });

    it('returns false for wrong total length', () => {
        expect(isImplicitEvmAccount('0xaabb')).toBe(false);
    });

    it('accepts account without 0x prefix', () => {
        const account = 'ab'.repeat(20) + '0'.repeat(24);
        expect(isImplicitEvmAccount(account)).toBe(true);
    });

    it('is case-insensitive for the trailing zeros check', () => {
        const account = '0x' + 'AB'.repeat(20) + '0'.repeat(24);
        expect(isImplicitEvmAccount(account)).toBe(true);
    });
});

describe('implicitSubstrateToEvm', () => {
    it('extracts the first 20 bytes as a 0x-prefixed lowercase EVM address', () => {
        const evm = '0xabcdef1234567890abcdef1234567890abcdef12';
        const account = evmToImplicitSubstrate(evm);
        expect(implicitSubstrateToEvm(account)).toBe(evm);
    });

    it('lowercases the result', () => {
        const account = '0x' + 'AB'.repeat(20) + '0'.repeat(24);
        const result = implicitSubstrateToEvm(account);
        expect(result).toBe('0x' + 'ab'.repeat(20));
    });

    it('roundtrips with evmToImplicitSubstrate', () => {
        const evm = '0x' + 'de'.repeat(20);
        expect(implicitSubstrateToEvm(evmToImplicitSubstrate(evm))).toBe(evm);
    });

    it('throws for non EVM-derived accounts', () => {
        const account = '0x' + 'ab'.repeat(20) + 'ff'.repeat(12);
        expect(() => implicitSubstrateToEvm(account)).toThrow(/not an implicit EVM/);
    });
});

const ALICE_SS58 = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';

describe('isSubstrateAddress', () => {
    it('returns true for a valid SS58 address', () => {
        expect(isSubstrateAddress(ALICE_SS58)).toBe(true);
    });

    it('returns false for an EVM address', () => {
        expect(isSubstrateAddress('0xd43593c715fdd31c61141abd04a99fd6822c8558')).toBe(false);
    });

    it('returns false for empty string', () => {
        expect(isSubstrateAddress('')).toBe(false);
    });

    it('returns false for a short string', () => {
        expect(isSubstrateAddress('abc')).toBe(false);
    });

    it('given a prefix, refuses an address encoded for another network', () => {
        const polkadot = encodeAddress(decodeAddress(ALICE_SS58), 0);
        expect(isSubstrateAddress(polkadot)).toBe(true);
        expect(isSubstrateAddress(polkadot, 42)).toBe(false);
        expect(isSubstrateAddress(ALICE_SS58, 42)).toBe(true);
        expect(substrateSs58ToAccountIdHex(polkadot, 42)).toBeNull();
        expect(substrateSs58ToAccountIdHex(polkadot, 0)).toBe(
            substrateSs58ToAccountIdHex(ALICE_SS58)
        );
    });
});

describe('evmToSubstrate checksum', () => {
    it('refuses a mixed-case address whose EIP-55 checksum is wrong', () => {
        const good = '0xd43593c715Fdd31c61141ABd04a99FD6822c8558';
        const typo = '0xD43593C715Fdd31c61141ABd04a99FD6822c8558';
        expect(evmToSubstrate(good)).toBe(evmToSubstrate(good.toLowerCase()));
        expect(evmToSubstrate(typo)).toBeNull();
        expect(evmToSubstrate(7 as never)).toBeNull();
    });
});

describe('isUnifiedAddress', () => {
    it('returns true for an EVM address mapped to Substrate', () => {
        const evm = '0xd43593c715fdd31c61141abd04a99fd6822c8558';
        const unified = evmToSubstrate(evm);
        expect(unified).not.toBeNull();
        expect(isUnifiedAddress(unified!)).toBe(true);
    });

    it('returns false for a native Substrate address', () => {
        expect(isUnifiedAddress(ALICE_SS58)).toBe(false);
    });

    it('returns false for an EVM address', () => {
        expect(isUnifiedAddress('0x1234567890abcdef1234567890abcdef12345678')).toBe(false);
    });

    it('given a prefix, refuses an address encoded for another network', () => {
        const unified = evmToSubstrate('0xd43593c715fdd31c61141abd04a99fd6822c8558')!;
        const polkadot = encodeAddress(decodeAddress(unified), 0);
        expect(isUnifiedAddress(unified, 42)).toBe(true);
        expect(isUnifiedAddress(polkadot)).toBe(true);
        expect(isUnifiedAddress(polkadot, 42)).toBe(false);
    });
});

describe('substrateToEvm', () => {
    it('converts unified SS58 → EVM H160', () => {
        const evm = '0xd43593c715fdd31c61141abd04a99fd6822c8558';
        const ss58 = evmToSubstrate(evm);
        expect(ss58).not.toBeNull();
        expect(substrateToEvm(ss58!)).toBe(evm);
    });

    it('returns null for a native Substrate address', () => {
        expect(substrateToEvm(ALICE_SS58)).toBeNull();
    });

    it('returns the same EVM address if given EVM input', () => {
        const evm = '0xd43593c715fdd31c61141abd04a99fd6822c8558';
        expect(substrateToEvm(evm)).toBe(evm);
    });

    it('given a prefix, refuses an address encoded for another network', () => {
        const evm = '0xd43593c715fdd31c61141abd04a99fd6822c8558';
        const polkadot = encodeAddress(decodeAddress(evmToSubstrate(evm)!), 0);
        expect(substrateToEvm(polkadot)).toBe(evm);
        expect(substrateToEvm(polkadot, 42)).toBeNull();
    });
});

describe('evmToSubstrate', () => {
    it('produces a valid unified SS58 from an EVM address', () => {
        const evm = '0xd43593c715fdd31c61141abd04a99fd6822c8558';
        const ss58 = evmToSubstrate(evm);
        expect(ss58).not.toBeNull();
        expect(isUnifiedAddress(ss58!)).toBe(true);
    });

    it('returns null for invalid input', () => {
        expect(evmToSubstrate('not-an-address')).toBeNull();
        expect(evmToSubstrate('')).toBeNull();
        expect(evmToSubstrate('0x' + 'zz'.repeat(20))).toBeNull();
    });

    it('roundtrips with substrateToEvm', () => {
        const evm = '0x' + 'ab'.repeat(20);
        const ss58 = evmToSubstrate(evm)!;
        expect(substrateToEvm(ss58)).toBe(evm);
    });
});

describe('accountIdHexToSs58', () => {
    it('refuses 64 characters that are not all hex', () => {
        expect(accountIdHexToSs58('0x' + 'zz'.repeat(32))).toBeNull();
        expect(accountIdHexToSs58('0x' + '12'.repeat(31) + 'g1')).toBeNull();
    });

    it('encodes 32-byte hex to SS58', () => {
        const hex = substrateSs58ToAccountIdHex(ALICE_SS58);
        expect(hex).not.toBeNull();
        expect(accountIdHexToSs58(hex!)).toBe(ALICE_SS58);
    });

    it('returns null for wrong-length hex', () => {
        expect(accountIdHexToSs58('0x1234')).toBeNull();
    });

    it('returns null for empty string', () => {
        expect(accountIdHexToSs58('')).toBeNull();
    });
});

describe('substrateSs58ToAccountIdHex', () => {
    it('returns 0x-prefixed 64-char hex for a valid SS58', () => {
        const hex = substrateSs58ToAccountIdHex(ALICE_SS58);
        expect(hex).toMatch(/^0x[0-9a-f]{64}$/);
    });

    it('returns null for empty string', () => {
        expect(substrateSs58ToAccountIdHex('')).toBeNull();
    });

    it('roundtrips with accountIdHexToSs58', () => {
        const hex = substrateSs58ToAccountIdHex(ALICE_SS58)!;
        expect(accountIdHexToSs58(hex)).toBe(ALICE_SS58);
    });
});

describe('addressToAccountIdHex', () => {
    it('handles SS58 input', () => {
        const expected = substrateSs58ToAccountIdHex(ALICE_SS58);
        expect(addressToAccountIdHex(ALICE_SS58)).toBe(expected);
    });

    it('handles EVM H160 input (mapped)', () => {
        const evm = '0xd43593c715fdd31c61141abd04a99fd6822c8558';
        const result = addressToAccountIdHex(evm);
        expect(result).toMatch(/^0x[0-9a-f]{64}$/);
        expect(result!.slice(2, 42)).toBe(evm.slice(2).toLowerCase());
        expect(result!.slice(42)).toBe('0'.repeat(24));
    });

    it('handles 0x-prefixed 64-char hex as pass-through', () => {
        const hex = '0x' + 'ab'.repeat(32);
        expect(addressToAccountIdHex(hex)).toBe(hex.toLowerCase());
    });

    it('returns null for empty string', () => {
        expect(addressToAccountIdHex('')).toBeNull();
    });
});

describe('parseEvmAddress', () => {
    const ADDR = '0x1234567890abcdef1234567890abcdef12345678';

    it('normaliza una dirección válida', () => {
        expect(parseEvmAddress(ADDR.toUpperCase().replace('0X', '0x'))).toBe(ADDR);
        expect(parseEvmAddress(ADDR.slice(2))).toBe(ADDR);
    });

    it('rechaza lo que no es una dirección, donde normalizeEvmAddress no', () => {
        expect(normalizeEvmAddress('hello')).toBe('0xhello');
        expect(parseEvmAddress('hello')).toBeNull();
    });

    it.each([
        ['vacía', ''],
        ['corta', '0x1234'],
        ['larga', ADDR + 'ff'],
        ['no hex', '0x' + 'z'.repeat(40)],
    ])('rechaza una dirección %s', (_label, value) => {
        expect(parseEvmAddress(value)).toBeNull();
    });
});

describe('un H160 se rellena por el final', () => {
    it('evmToImplicitSubstrate añade al final (el runtime)', () => {
        const hex = evmToImplicitSubstrate('0x' + 'ab'.repeat(20)).slice(2);

        expect(hex.slice(0, 40)).toBe('ab'.repeat(20));
        expect(hex.slice(40)).toBe('00'.repeat(12));
    });
});

describe('Solana accounts', () => {
    const key = new Uint8Array(32).map((_, i) => i + 1);
    it('a Solana address is the account itself, as SS58', async () => {
        const { base58Encode, encodeAddress } = await import('@polkadot/util-crypto');
        const { solanaToSs58, ss58ToSolana } = await import('../../../src/foundation');
        const solana = base58Encode(key);
        expect(solanaToSs58(solana)).toBe(encodeAddress(key, 42));
        expect(ss58ToSolana(encodeAddress(key, 42))).toBe(solana);
    });

    it('refuses what is not a 32-byte base58 key', async () => {
        const { solanaToSs58, ss58ToSolana } = await import('../../../src/foundation');
        const { encodeAddress } = await import('@polkadot/util-crypto');
        expect(solanaToSs58(encodeAddress(key, 42))).toBeNull();
        expect(solanaToSs58('0OIl')).toBeNull();
        expect(ss58ToSolana('nope')).toBeNull();
    });
});
