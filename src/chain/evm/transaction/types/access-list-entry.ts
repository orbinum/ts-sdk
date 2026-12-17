/** One entry of an EIP-2930 access list: a 20-byte `0x` address and its 32-byte `0x` storage keys. */
export interface AccessListEntry {
    address: string;
    storageKeys: string[];
}
