import { Keccak256 } from '@polkadot-api/substrate-bindings';
import { toHex } from '../../../foundation';

const topic = (signature: string) => toHex(Keccak256(new TextEncoder().encode(signature)));

/** topic0 of the token standards' events, derived from their signatures. */
export const ERC_EVENT_TOPICS = {
    Transfer: topic('Transfer(address,address,uint256)'),
    Approval: topic('Approval(address,address,uint256)'),
    ApprovalForAll: topic('ApprovalForAll(address,address,bool)'),
    TransferSingle: topic('TransferSingle(address,address,address,uint256,uint256)'),
    TransferBatch: topic('TransferBatch(address,address,address,uint256[],uint256[])'),
    Deposit: topic('Deposit(address,uint256)'),
    Withdrawal: topic('Withdrawal(address,uint256)'),
} as const;
