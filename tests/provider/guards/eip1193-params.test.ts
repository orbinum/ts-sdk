import { describe, expect, it } from 'vitest';
import {
    isEthAccountsPermissionRequest,
    isEthSendTransactionParams,
    isPersonalSignParams,
    isSignTypedDataV4Params,
    isSwitchChainParams,
} from '../../../src/provider/guards/index';

/**
 * Tests for isEthSendTransactionParams and isPersonalSignParams /
 * isSignTypedDataV4Params / isSwitchChainParams.
 */
const FROM = '0x2c7536e3605d9c16a7a3d7b1898e529396a65c23';

describe('isEthSendTransactionParams', () => {
    it('takes a call, a deploy, and legacy or EIP-1559 pricing', () => {
        expect(
            isEthSendTransactionParams([{ from: FROM, to: FROM, value: '0x1', data: '0x' }])
        ).toBe(true);
        expect(isEthSendTransactionParams([{ from: FROM, data: '0x6080' }])).toBe(true);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, gasPrice: '0x3b9aca00' }])).toBe(
            true
        );
        expect(
            isEthSendTransactionParams([
                { from: FROM, to: FROM, maxFeePerGas: '0x1', gas: '0x5208' },
            ])
        ).toBe(true);
    });

    it('refuses a missing sender, malformed fields, or two calldatas that disagree', () => {
        expect(isEthSendTransactionParams([{ to: FROM }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, value: 1 }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, data: '0xabc' }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, data: '0x01', input: '0x02' }])).toBe(
            false
        );
        expect(isEthSendTransactionParams({ from: FROM })).toBe(false);
    });

    it('takes only the declared fields, and a type of 0x0 or 0x2', () => {
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, type: '0x2' }])).toBe(true);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, type: '0x0' }])).toBe(true);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, type: '0x1' }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, accessList: [] }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, authorizationList: [] }])).toBe(
            false
        );
    });

    it('takes quantities only in their canonical spelling', () => {
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, value: '0x0' }])).toBe(true);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, value: '0x01' }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, value: '0x' }])).toBe(false);
        expect(isEthSendTransactionParams([{ from: FROM, to: FROM, nonce: '0x00' }])).toBe(false);
    });
});

describe('isPersonalSignParams / isSignTypedDataV4Params / isSwitchChainParams', () => {
    it('reads personal_sign as [message, address]', () => {
        expect(isPersonalSignParams(['0x68656c6c6f', FROM])).toBe(true);
        expect(isPersonalSignParams([FROM])).toBe(false);
        expect(isPersonalSignParams(['0x68656c6c6f', FROM, ''])).toBe(true);
        expect(isPersonalSignParams(['0x68656c6c6f', FROM, 7])).toBe(false);
        expect(isPersonalSignParams(['0x68656c6c6f', FROM, '', 'extra'])).toBe(false);
    });

    it('bounds personal_sign to 16 KiB once decoded, hex or text', () => {
        const max = 16 * 1024;
        expect(isPersonalSignParams(['0x' + 'ab'.repeat(max), FROM])).toBe(true);
        expect(isPersonalSignParams(['0x' + 'ab'.repeat(max + 1), FROM])).toBe(false);
        expect(isPersonalSignParams(['a'.repeat(max), FROM])).toBe(true);
        expect(isPersonalSignParams(['a'.repeat(max + 1), FROM])).toBe(false);
        expect(isPersonalSignParams(['\u00e9'.repeat(max / 2 + 1), FROM])).toBe(false);
    });

    it('takes typed data as JSON or an object, with the four members', () => {
        const typed = { types: { Mail: [] }, primaryType: 'Mail', domain: {}, message: {} };
        expect(isSignTypedDataV4Params([FROM, JSON.stringify(typed)])).toBe(true);
        expect(isSignTypedDataV4Params([FROM, typed])).toBe(true);
        expect(isSignTypedDataV4Params([FROM, '{not json'])).toBe(false);
        expect(isSignTypedDataV4Params([FROM, { types: {} }])).toBe(false);
        expect(isSignTypedDataV4Params([FROM, typed, 'extra'])).toBe(false);
        expect(isSignTypedDataV4Params([FROM, { ...typed, primaryType: 'Other' }])).toBe(false);
        expect(isSignTypedDataV4Params([FROM, { ...typed, primaryType: 'constructor' }])).toBe(
            false
        );
        expect(
            isSignTypedDataV4Params([
                FROM,
                '{"types":{"__proto__":[],"Mail":[]},"primaryType":"Mail","domain":{},"message":{}}',
            ])
        ).toBe(false);
    });

    it('measures typed data sent as an object, and refuses one that cannot be serialised', () => {
        const typed = { types: {}, primaryType: 'Mail', domain: {}, message: {} };
        const huge = { ...typed, message: { blob: 'x'.repeat(64 * 1024) } };
        expect(isSignTypedDataV4Params([FROM, huge])).toBe(false);
        const cyclic: Record<string, unknown> = { ...typed, message: {} };
        (cyclic['message'] as Record<string, unknown>)['self'] = cyclic;
        expect(isSignTypedDataV4Params([FROM, cyclic])).toBe(false);
        const trap = {
            ...typed,
            get domain(): never {
                throw new Error('trap');
            },
        };
        expect(isSignTypedDataV4Params([FROM, trap])).toBe(false);
        expect(isSignTypedDataV4Params([FROM, { ...typed, message: 1n }])).toBe(false);
    });

    it('takes a hex chain id', () => {
        expect(isSwitchChainParams([{ chainId: '0xa8c' }])).toBe(true);
        expect(isSwitchChainParams([{ chainId: 2700 }])).toBe(false);
    });
});

describe('isEthAccountsPermissionRequest', () => {
    it('takes exactly [{ eth_accounts: {} }]', () => {
        expect(isEthAccountsPermissionRequest([{ eth_accounts: {} }])).toBe(true);
    });

    it('refuses any other capability, shape or count', () => {
        for (const bad of [
            undefined,
            [],
            {},
            [{}],
            [{ eth_accounts: {} }, { eth_accounts: {} }],
            [{ eth_accounts: {}, eth_chainId: {} }],
            [{ eth_chainId: {} }],
            [{ eth_accounts: true }],
            [{ eth_accounts: [] }],
            [[{ eth_accounts: {} }]],
        ]) {
            expect(isEthAccountsPermissionRequest(bad), JSON.stringify(bad)).toBe(false);
        }
    });
});
