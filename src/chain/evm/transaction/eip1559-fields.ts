import { fromHex, isHexOfLength } from '../../../foundation';
import { quantityBytes } from './rlp';
import type { RlpInput } from './rlp';
import type { Eip1559Transaction } from './types';

const addressBytes = (address: string, where: string): Uint8Array => {
    if (!isHexOfLength(address, 20)) {
        throw new Error(`${where}: expected a 20-byte 0x address, got ${address}`);
    }
    return fromHex(address);
};

const dataBytes = (data: string): Uint8Array => {
    if (!/^0x([0-9a-fA-F]{2})*$/.test(data)) {
        throw new Error('tx.data: expected 0x-prefixed hex of whole bytes');
    }
    return fromHex(data);
};

/**
 * The fields of `tx` as RLP items, in the order EIP-1559 fixes, checked: a malformed
 * field throws, naming it. The chain id must be positive and, like the nonce and gas,
 * fit 64 bits; fees and value fit 256. Shared by the hash a wallet signs and the serialisation it
 * submits, so the two can never disagree.
 */
export function eip1559Fields(tx: Eip1559Transaction): RlpInput[] {
    if (typeof tx.chainId === 'bigint' && tx.chainId === 0n) {
        throw new Error('tx.chainId: expected a positive chain id, got 0');
    }
    return [
        quantityBytes(tx.chainId, 'tx.chainId', 64),
        quantityBytes(tx.nonce, 'tx.nonce', 64),
        quantityBytes(tx.maxPriorityFeePerGas, 'tx.maxPriorityFeePerGas'),
        quantityBytes(tx.maxFeePerGas, 'tx.maxFeePerGas'),
        quantityBytes(tx.gas, 'tx.gas', 64),
        tx.to === null ? new Uint8Array(0) : addressBytes(tx.to, 'tx.to'),
        quantityBytes(tx.value, 'tx.value'),
        dataBytes(tx.data),
        (tx.accessList ?? []).map((entry, i) => [
            addressBytes(entry.address, `tx.accessList[${i}].address`),
            entry.storageKeys.map((key, k) => {
                if (!isHexOfLength(key, 32)) {
                    throw new Error(
                        `tx.accessList[${i}].storageKeys[${k}]: expected 32 bytes of 0x hex`
                    );
                }
                return fromHex(key);
            }),
        ]),
    ];
}
