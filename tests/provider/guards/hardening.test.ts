import { describe, expect, it } from 'vitest';
import {
    isEthAccountsPermissionRequest,
    isEthSendTransactionParams,
    isUtf8Within,
} from '../../../src/provider/guards/index';

/** The guards' refusals of ambiguous fee specs, out-of-range quantities, permission caveats and text that could mislead a signer. */
const FROM = '0x2c7536e3605d9c16a7a3d7b1898e529396a65c23';

describe('isEthSendTransactionParams', () => {
    it('takes a null `to` as a deploy', () => {
        expect(isEthSendTransactionParams([{ from: FROM, to: null, data: '0x00' }])).toBe(true);
    });

    it('refuses gasPrice beside the EIP-1559 caps, and a tip above its cap', () => {
        expect(
            isEthSendTransactionParams([{ from: FROM, gasPrice: '0x1', maxFeePerGas: '0x2' }])
        ).toBe(false);
        expect(
            isEthSendTransactionParams([
                { from: FROM, gasPrice: '0x1', maxPriorityFeePerGas: '0x1' },
            ])
        ).toBe(false);
        expect(
            isEthSendTransactionParams([
                { from: FROM, maxFeePerGas: '0x1', maxPriorityFeePerGas: '0x2' },
            ])
        ).toBe(false);
        expect(
            isEthSendTransactionParams([
                { from: FROM, maxFeePerGas: '0x2', maxPriorityFeePerGas: '0x2' },
            ])
        ).toBe(true);
    });

    it('holds nonce and gas to 64 bits', () => {
        expect(isEthSendTransactionParams([{ from: FROM, nonce: '0x' + 'f'.repeat(16) }])).toBe(
            true
        );
        expect(isEthSendTransactionParams([{ from: FROM, nonce: '0x1' + '0'.repeat(16) }])).toBe(
            false
        );
        expect(isEthSendTransactionParams([{ from: FROM, gas: '0x1' + '0'.repeat(16) }])).toBe(
            false
        );
    });
});

describe('isEthAccountsPermissionRequest', () => {
    it('refuses eth_accounts with caveats', () => {
        expect(isEthAccountsPermissionRequest([{ eth_accounts: { requiredMethods: [] } }])).toBe(
            false
        );
    });
});

describe('isUtf8Within', () => {
    it('takes text with tabs and line breaks', () => {
        expect(isUtf8Within('Sign in\r\nURI:\thttps://a.example', 1024)).toBe(true);
    });

    it('refuses lone surrogates, bidi overrides and other controls', () => {
        for (const bad of ['a\uD800b', 'pay \u202Eevil', 'x\u2066y', 'nul\u0000', 'del\u007F']) {
            expect(isUtf8Within(bad, 1024)).toBe(false);
        }
    });
});
