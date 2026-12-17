/**
 * The WebCrypto key this package takes and hands back. Declared here because it is
 * not in the `esnext` lib: a consumer without `dom` or `@types/node` (a React Native
 * app) could not otherwise name it. Structurally the same as theirs.
 */
export interface CryptoKey {
    readonly algorithm: { name: string; [key: string]: unknown };
    readonly extractable: boolean;
    readonly type: string;
    readonly usages: string[];
}
