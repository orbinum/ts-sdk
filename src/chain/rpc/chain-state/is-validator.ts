import type { RpcRequester } from '../types';

/** Whether an SS58 account is an active Aura validator, read from `pallet_aura::Authorities` at the best block. */
export function isValidator(node: RpcRequester, ss58Address: string): Promise<boolean> {
    return node.request<boolean>('chain_isValidator', [ss58Address]);
}
