import { assertU32 } from '../../../../../protocol/bound/fields/ints';

/** Throws, naming `where`, unless `len` is a memo length in bytes the runtime API takes (a `u32`). */
export function assertMemoLen(len: number, where: string): void {
    assertU32(len, where);
}
