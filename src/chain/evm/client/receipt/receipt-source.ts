import type { RpcRequester } from '../../../rpc';

/** What waiting for a receipt needs of an EVM client. */
export interface ReceiptSource extends RpcRequester {
    getTransactionReceipt(txHash: string): Promise<Record<string, unknown> | null>;
    getTransactionByHash(txHash: string): Promise<Record<string, unknown> | null>;
}
