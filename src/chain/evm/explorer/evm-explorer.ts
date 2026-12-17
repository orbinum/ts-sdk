import type { EvmClient } from '../client';
import { getAddressBalance, getAddressInfo, getAddressNonce, getIsContract } from './address';
import { getBlock, getBlockTransactions, getLatestBlocks } from './blocks';
import { getTokenBalance, getTokenInfo, getTokenTransfers } from './tokens';
import { getTransaction, getTransactionsByAddress } from './transactions';
import type {
    EvmAddressInfo,
    EvmBlock,
    EvmTransaction,
    EvmTxSummary,
    TokenInfo,
    TokenTransfer,
} from './types';

/** The explorer read model bound to one `EvmClient`: a facade over the functions of the same names. */
export class EvmExplorer {
    constructor(private readonly evm: EvmClient) {}

    getLatestBlocks(count = 10): Promise<EvmBlock[]> {
        return getLatestBlocks(this.evm, count);
    }

    getBlock(hashOrNumber: string | number): Promise<EvmBlock | null> {
        return getBlock(this.evm, hashOrNumber);
    }

    getBlockTransactions(hashOrNumber: string | number): Promise<EvmTransaction[]> {
        return getBlockTransactions(this.evm, hashOrNumber);
    }

    getTransaction(hash: string): Promise<EvmTransaction | null> {
        return getTransaction(this.evm, hash);
    }

    getTransactionsByAddress(address: string, maxBlocks = 300): Promise<EvmTxSummary[]> {
        return getTransactionsByAddress(this.evm, address, maxBlocks);
    }

    getAddressInfo(address: string): Promise<EvmAddressInfo> {
        return getAddressInfo(this.evm, address);
    }

    getBalance(address: string): Promise<bigint> {
        return getAddressBalance(this.evm, address);
    }

    getNonce(address: string): Promise<number> {
        return getAddressNonce(this.evm, address);
    }

    getIsContract(address: string): Promise<boolean> {
        return getIsContract(this.evm, address);
    }

    getTokenInfo(address: string): Promise<TokenInfo | null> {
        return getTokenInfo(this.evm, address);
    }

    getTokenTransfers(address: string, holderAddress?: string): Promise<TokenTransfer[]> {
        return getTokenTransfers(this.evm, address, holderAddress);
    }

    getTokenBalance(tokenAddress: string, holderAddress: string): Promise<string> {
        return getTokenBalance(this.evm, tokenAddress, holderAddress);
    }
}
