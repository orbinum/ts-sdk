import type { EthTransactionRequest } from '../../eip1193';
import { MAX_TRANSACTION_DATA_BYTES } from '../limits';
import { isEvmAddressShape, isHexData, isHexQuantity, isRecord } from '../values';

/**
 * `eth_sendTransaction`'s params: `[transaction]` with only the fields of
 * `EthTransactionRequest`, each well formed; a `type` of `0x0` or `0x2` only; and
 * `data` and `input` equal when both are given (two different calldatas would leave the
 * user approving one of them unknowingly); `gasPrice` never beside the EIP-1559 fee caps,
 * which would be two fee specs for one transaction, and a priority fee no higher than its
 * cap; `nonce` and `gas` within 64 bits. Any other field (an access list, blob or
 * authorization fields) is refused rather than dropped, since the user would approve a
 * transaction other than the one the dapp described.
 */
const QUANTITIES = [
    'value',
    'gas',
    'maxFeePerGas',
    'maxPriorityFeePerGas',
    'gasPrice',
    'nonce',
    'chainId',
] as const;

const U64_QUANTITY = /^0x(0|[1-9a-fA-F][0-9a-fA-F]{0,15})$/;

const FIELDS: readonly string[] = [...QUANTITIES, 'from', 'to', 'data', 'input', 'type'];

export function isEthSendTransactionParams(value: unknown): value is [EthTransactionRequest] {
    if (!Array.isArray(value) || value.length !== 1 || !isRecord(value[0])) return false;
    const tx = value[0];
    if (!Object.keys(tx).every((key) => FIELDS.includes(key))) return false;
    if (tx['type'] !== undefined && tx['type'] !== '0x0' && tx['type'] !== '0x2') return false;
    if (!isEvmAddressShape(tx['from'])) return false;
    if (tx['to'] !== undefined && tx['to'] !== null && !isEvmAddressShape(tx['to'])) return false;
    if (!QUANTITIES.every((key) => tx[key] === undefined || isHexQuantity(tx[key]))) return false;
    for (const key of ['nonce', 'gas'] as const) {
        const quantity = tx[key];
        if (
            quantity !== undefined &&
            (typeof quantity !== 'string' || !U64_QUANTITY.test(quantity))
        ) {
            return false;
        }
    }
    const { maxFeePerGas: max, maxPriorityFeePerGas: tip } = tx;
    if (tx['gasPrice'] !== undefined && (max !== undefined || tip !== undefined)) return false;
    if (typeof max === 'string' && typeof tip === 'string' && BigInt(tip) > BigInt(max)) {
        return false;
    }
    const { data, input } = tx;
    if (data !== undefined && !isHexData(data, MAX_TRANSACTION_DATA_BYTES)) return false;
    if (input !== undefined && !isHexData(input, MAX_TRANSACTION_DATA_BYTES)) return false;
    return data === undefined || input === undefined || data.toLowerCase() === input.toLowerCase();
}
