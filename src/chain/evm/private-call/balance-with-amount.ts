import type { RpcRequester } from '../../rpc';

/** What `account` holds once a spend pays it `amount`: its balance at the latest block, and `amount`. */
export async function balanceWithAmount(
    evm: RpcRequester,
    account: string,
    amount: bigint
): Promise<bigint> {
    return (
        BigInt(await evm.request<string>('eth_getBalance', [account.toLowerCase(), 'latest'])) +
        amount
    );
}
