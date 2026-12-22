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
