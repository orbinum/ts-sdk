# Changelog

All notable changes to `@orbinum/ts-sdk` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.2] - 2026-12-26

### Fixed

- **`staking.config()` keeps `nominatorUnbondDuration` right across an era change.** It checked
  the runtime's value, read at the best block, against the finalized era, so until the change
  was finalized it returned the full `bondingDuration` (28 eras instead of 2). Both are now read
  at the best block, as the private exit quote already did.

## [0.1.1] - 2026-12-17

### Added

- **`decodeAbiString(hex, maxBytes?)`**: the bound on the string's length is a parameter,
  `MAX_BYTES` (1024, a token's name or symbol) by default, so a caller that reads a longer
  string, such as a token URI that is a `data:` URI, passes its own instead of losing it.
  A bound that is not a positive integer throws `RangeError`. Calls without it behave as in
  0.1.0.

## [0.1.0] - 2026-12-16

The first release of `@orbinum/ts-sdk`, the public TypeScript SDK for Orbinum, post-quantum
from the start.

### Added

- **Chain access** (`OrbinumClient`): Substrate and EVM over one connection, the node's
  RPC, the shielded pool's pallet, transaction submission and results, for runtime spec 27
  (`MIN_SPEC_VERSION`) and later.
- **Public balances from the node**: `readAccountBalance(node, account)` reads
  `System.Account` with one JSON-RPC call (`state_getStorage`), over HTTP, with no
  WebSocket open; `BalancesModule.watch(account, onBalance, onError?)`
  (`watchAccountBalance`) follows it at the node's best block over the client's connection.
  Both decode with `systemAccountKey` and `decodeAccountInfo`, which a caller can use on
  its own. An indexer's copy of a balance trails the chain: read the node for what to show.
- **Post-quantum accounts**: `pqAddress` and the `AccountKeys` pallet (`bindKey`,
  `rotateKey`, `rotationNonce`, `lockClassical`, `isClassicalLocked`). `bindKey` binds an
  account's first key; `rotateKey` replaces it with the bound key's consent
  (`signRotateKey`), sent with the nonce the consent names. A post-quantum account is an
  EVM account, reached through signed extrinsics (`evmCall`, `evmCreate`). The key and its
  signatures stay in the wallet.
- **The post-quantum shielded pool**: 48-byte Poseidon digests, hash-owned notes, transfers
  of 2, 4 or 8 notes, the D6 memo formats, private calls from keyless accounts.
- **Statement versions**: every spend carries `statement_version`, decoded by
  `mapExtrinsicArgs`: the STARK statement version (AIR revision) its proof was built for,
  1 on spec 27. Rejection code 10 is `UnsupportedStatementVersion`.
- **Spend work**: `shieldedPool.spendWorkBits()` reads `ShieldedPool.SpendWorkBits`, the
  work the runtime asks of an unsigned spend, and `mapExtrinsicArgs` decodes each spend's
  `work`. Pool rejections 15 (`PoolResetting`) and 16 (`InsufficientWork`) are named.
- **STARK verdicts**: `ZkVerifierModule` reads `ZkVerifier.VerificationStats`, how many
  proofs each statement version checked and verified; `CircuitId` names the two statements,
  `Transfer` (1) and `Unshield` (2), which a bound spend shares.
- **Forest geometry and leaf windows**: tree indices and paths, and the commitments of a
  1024-leaf window read from the node (`PrivacyModule.getLeafWindow`).
- **Payee addresses and payment requests**: `orbpq1` addresses (`checkPqRecipient`) and
  `orbpay1:` payment requests.
- **Payment proofs**: `orbproof1:` proofs a backend verifies (`verifyPqPaymentProof`),
  and `orbinum-verify.wasm`, the same check as a WASI module.
- **`@orbinum/ts-sdk/provider`**: what a dapp needs to talk to Orbinum Wallet
  (`window.orbinum`, an EIP-1193 provider), with no peer at runtime.
- **`@orbinum/ts-sdk/browser`**: connecting a Substrate browser extension.
- **The custody boundary**: building, proving, grinding and submitting a spend, its memo
  digests, locally built Merkle paths and post-quantum transaction signatures need the
  wallet root and are `@orbinum/wallet-sdk`'s. This package keeps what anyone may compute
  or check: shielding, reads, addresses, payment proofs and `verifyPath`.

### Security

- The client pins its chain: `expectedGenesis` (in `OrbinumClient.connect`) refuses a node
  serving another chain, and without it the node's own genesis is pinned at connect. Every
  signed submit (`submitSigned`, `signAndSubmit`, each module's calls) hands the signer only
  transactions for that chain, so a node reset or swapped under a running session gets no
  signature valid elsewhere. `signAndSubmitTx(tx, signer, expectedGenesis, options)` requires
  the genesis, so no direct caller signs for whatever chain the node serves; a text signer
  used outside the client must be given its `expectedGenesis`.
- A text signer's `signBytes` never signs a transaction text, whose signature the runtime
  takes as the transaction; `signTransactionText` signs only one, for an app that wraps
  the signer to show the text while the wallet asks.
- `isUnifiedAddress` and `substrateToEvm` take an optional `ss58Prefix`, as
  `isSubstrateAddress` does, refusing an address encoded for another network.
- Node answers are bounded and checked before use: JSON-RPC bodies are read up to a cap
  (`maxResponseBytes`, 64 MiB by default), EVM RPC answers must match the request id and
  their error text is stripped of control characters, and the privacy RPC's roots, proofs,
  nullifier statuses and pool stats are refused unless canonical and well-formed.
- `ismp.events` (`ismp_queryEvents`) refuses a reversed or oversized range and asks in
  chunks the node serves.
- EIP-712 typed data is checked before hashing: names, types, member counts and nesting are
  bounded, so a hostile request cannot exhaust the signer.
- A payment proof does not show the payee's scan will find its note, since the payer picks
  the memo's key and tag: `checkPqPaymentProof` and the payment-proofs guide say a payee
  imports the note from the proof it accepts.
- `orbinum-verify.wasm` refuses a request that nests deeper than a flat object, before
  parsing it, instead of ending without an answer.
