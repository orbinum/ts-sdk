import type { EvmClient } from '../../client';
import { ERC_SELECTORS } from '../../erc';
import { addressWord } from '../node';

/** The raw ERC-20 balance (`0x` hex) of `holderAddress` in the token at `tokenAddress`; `0x0` when the call fails. */
export async function getTokenBalance(
    evm: Pick<EvmClient, 'call'>,
    tokenAddress: string,
    holderAddress: string
): Promise<string> {
    const data = `${ERC_SELECTORS.balanceOf}${addressWord(holderAddress)}`;
    try {
        return (await evm.call(tokenAddress, data)) ?? '0x0';
    } catch {
        return '0x0';
    }
}
