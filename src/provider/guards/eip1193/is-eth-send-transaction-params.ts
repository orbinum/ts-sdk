import type { EthTransactionRequest } from '../../eip1193';
import { MAX_TRANSACTION_DATA_BYTES } from '../limits';
import { isEvmAddressShape, isHexData, isHexQuantity, isRecord } from '../values';

const QUANTITIES = [
    'value',
    'gas',
    'maxFeePerGas',
    'maxPriorityFeePerGas',
    'gasPrice',
    'nonce',
    'chainId',
] as const;

const FIELDS: ReadonlySet<string> = new Set([...QUANTITIES, 'from', 'to', 'data', 'input', 'type']);

/**
 * `eth_sendTransaction`'s params: `[transaction]` with only the fields of
 * `EthTransactionRequest`, each well formed; a `type` of `0x0` or `0x2` only; and
 * `data` and `input` equal when both are given (two different calldatas would leave the
 * user approving one of them unknowingly). Any other field (an access list, blob or
 * authorization fields) is refused rather than dropped, since the user would approve a
 * transaction other than the one the dapp described.
 */
export function isEthSendTransactionParams(value: unknown): value is [EthTransactionRequest] {
    if (!Array.isArray(value) || value.length !== 1 || !isRecord(value[0])) return false;
    const tx = value[0];
    if (!Object.keys(tx).every((key) => FIELDS.has(key))) return false;
    if (tx['type'] !== undefined && tx['type'] !== '0x0' && tx['type'] !== '0x2') return false;
    if (!isEvmAddressShape(tx['from'])) return false;
    if (tx['to'] !== undefined && tx['to'] !== null && !isEvmAddressShape(tx['to'])) return false;
    if (!QUANTITIES.every((key) => tx[key] === undefined || isHexQuantity(tx[key]))) return false;
    const { data, input } = tx;
    if (data !== undefined && !isHexData(data, MAX_TRANSACTION_DATA_BYTES)) return false;
    if (input !== undefined && !isHexData(input, MAX_TRANSACTION_DATA_BYTES)) return false;
    return data === undefined || input === undefined || data.toLowerCase() === input.toLowerCase();
}
