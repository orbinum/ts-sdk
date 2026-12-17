import type { PrivateCallRequest } from '../types';

/**
 * The request with the runtime's field names: `bytes` renders the fixed-size byte
 * arrays (the call digest, the hidden owner) and `address` the 20-byte step targets;
 * calldata stays bytes.
 */
export function privateCallRequestFields<K, A>(
    request: PrivateCallRequest,
    bytes: (bytes: Uint8Array) => K,
    address: (hex: string) => A
) {
    return {
        call: bytes(request.call),
        deadline: request.deadline,
        gas_limit: request.gasLimit,
        steps: request.steps.map((step) => ({
            target: address(step.target.toLowerCase()),
            input: step.input,
            value: step.value,
        })),
        min_return: request.minReturn,
        hidden: bytes(request.hidden),
    };
}
