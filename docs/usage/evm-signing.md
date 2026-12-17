# EVM signing, for wallets

`eip1559SigningHash`, `serializeSignedEip1559`, `personalMessageHash` and `typedDataHash`
(in the root entry) build what an EVM account signs, without a key. A wallet signs the
32-byte hash with its own secp256k1 key and submits the result with
`EvmClient.sendRawTransaction`.

EIP-712 typed data is checked before hashing: names, types, member counts and nesting are
bounded, so a hostile request cannot exhaust the signer.

A text signer's `signBytes` never signs a transaction text, whose signature the runtime
takes as the transaction; `signTransactionText` signs only one, for an app that wraps the
signer to show the text while the wallet asks.
