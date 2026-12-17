import type { EvmClient } from '../../client';
import { decodeAbiString, decodeAbiUint, ERC_SELECTORS } from '../../erc';
import type { TokenInfo } from '../types';

/** ERC-20 metadata of a token contract read with ABI calls; null when the address does not look like one. */
export async function getTokenInfo(
    evm: Pick<EvmClient, 'batchRequest'>,
    address: string
): Promise<TokenInfo | null> {
    const addr = address.toLowerCase();
    const call = (data: string) => ({
        method: 'eth_call',
        params: [{ to: addr, data }, 'latest'],
    });
    const [name, symbol, decimals, totalSupply] = await evm
        .batchRequest<(string | null)[]>([
            call(ERC_SELECTORS.name),
            call(ERC_SELECTORS.symbol),
            call(ERC_SELECTORS.decimals),
            call(ERC_SELECTORS.totalSupply),
        ])
        .catch(() => [null, null, null, null]);

    const isErc20 = !!(totalSupply && totalSupply !== '0x' && symbol && decimals);
    if (!isErc20 && !name && !symbol) return null;

    return {
        address: addr,
        name: decodeAbiString(name),
        symbol: decodeAbiString(symbol),
        decimals: decimals ? Number(decodeAbiUint(decimals)) : 18,
        totalSupply: totalSupply ?? '0x0',
        isErc20,
    };
}
