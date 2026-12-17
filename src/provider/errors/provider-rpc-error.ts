import type { ProviderRpcErrorShape } from './provider-rpc-error-shape';

/**
 * An error a provider rejects a request with (EIP-1193 `ProviderRpcError`). Dapps
 * switch on `code`; `message` is for logs; `toShape()` is the plain shape, to send
 * across a channel.
 */
export class ProviderRpcError extends Error implements ProviderRpcErrorShape {
    override readonly name = 'ProviderRpcError';

    constructor(
        readonly code: number,
        message: string,
        readonly data?: unknown
    ) {
        super(message);
    }

    toShape(): ProviderRpcErrorShape {
        return this.data === undefined
            ? { code: this.code, message: this.message }
            : { code: this.code, message: this.message, data: this.data };
    }
}
