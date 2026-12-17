import type { AccountBalance } from './account-balance';

type Num = bigint | number | string;

/** A `System.Account` value as polkadot-api decodes it through untyped metadata. */
export type RawAccount = {
    nonce: number;
    data: {
        free: Num;
        reserved: Num;
        frozen?: Num;
        misc_frozen?: Num;
        fee_frozen?: Num;
    };
};

/** `raw` as an `AccountBalance`: older runtimes name the frozen part `misc_frozen`. */
export function accountBalanceOf({ nonce, data }: RawAccount): AccountBalance {
    const frozen = data.frozen ?? data.misc_frozen ?? 0;
    return {
        free: BigInt(data.free),
        reserved: BigInt(data.reserved),
        frozen: BigInt(frozen),
        nonce,
    };
}
