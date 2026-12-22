import type { HexString } from '../values';

/**
 * The transaction a dapp hands `eth_sendTransaction`, quantities as hex (EIP-1474); the
 * wallet fills what is left out (nonce, gas, fees) and shows the result to the user
 * before signing. `from` must be the account this origin is connected with; `to` is
 * absent or null to deploy `data` as a contract; `input` is calldata as some libraries send it,
 * and must equal `data` when both are given; `gasPrice` (legacy pricing), never beside
 * `maxFeePerGas` or `maxPriorityFeePerGas`, is read as both fee caps of a type-2 transaction; `type`, when a library sends it, is `0x0` or `0x2`,
 * and either way the wallet signs a type-2 transaction. No other field is accepted.
 */
export interface EthTransactionRequest {
    from: HexString;
    to?: HexString | null;
    value?: HexString;
    data?: HexString;
    input?: HexString;
    gas?: HexString;
    maxFeePerGas?: HexString;
    maxPriorityFeePerGas?: HexString;
    gasPrice?: HexString;
    nonce?: HexString;
    chainId?: HexString;
    type?: '0x0' | '0x2';
}
