# Changelog

All notable changes to `@orbinum/ts-sdk` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **Licensed under Apache-2.0 instead of MIT**, with a `NOTICE` file, now part of the npm package.
  Versions up to 0.2.0 stay under MIT.

### Fixed

- **`staking.config()` keeps `nominatorUnbondDuration` right across an era change.** It checked
  the runtime's value, read at the best block, against the finalized era, so until the change
  was finalized it returned the full `bondingDuration` (28 eras instead of 2). Both are now read
  at the best block, as the private exit quote already did. Also in 0.1.2.

## [0.2.0] - 2026-12-22

### Changed

- **Runtime spec 28 or later** (`MIN_SPEC_VERSION`): a spend is priced by the runtime, so the
  SDK reads its fees from the chain instead of a fixed floor.
- **Spend fees are quoted by the chain**, at the current fee multiplier:
  `ShieldedPoolModule.transferFee`, `unshieldFee`, `boundSpendFee` (with the gas a private
  call routes), `storagePrice` and `feeParameters`. A spend pays what a signed extrinsic of
  its length and weight pays, plus the weight of the state it stores; the multiplier can
  move before inclusion, so a wallet adds a margin, which tips the block author.
- **The boundary fee** (`boundaryFee`, `boundaryFeeOf`): 0.25 % of the value crossing the
  pool, rounded up, capped by governance (`FeeParameters.boundaryFeeCap`), split 80/20
  between the treasury and the era's reward pool. A shield pays it on top; an unshield's
  recipient, a private call and a validator collecting its fees receive the amount less it.
- **`privateSharesFor`** matches the runtime's entry price: the offset price, never below
  pro rata, so below a share price of one (after a slash) it estimates the pro-rata count.
- **`MessageFeeUpdated`** carries the ISMP charge as weights (`weight`, `byteWeight`), priced
  at the current fee multiplier.
- **`@orbinum/arch` checks the sources** (`pnpm arch`, in `pnpm check`): one header per file
  right after its imports, every cast with a `SAFETY:` note, no instance built at module scope,
  imports through each folder's barrel, and the layers ranked in `arch.config.json`.

### Added

- Events `SpendPricePaid`, `BoundaryFeePaid` and `FeeParametersSet`; error kinds for
  `SpendPriceUnpaid` and `PoolInsolvent` (`paused`).
- **Slash holds in private staking**: `PrivateStakingModule.slashHold(poolId)` (the era a hold
  on the pool's entries ends, or `null`) and `maxEntryWait()` (the eras an entry may wait
  unsettled before it is refunded); the `SlashPending` entry refusal, checked after
  `NotPrivate`; the `EntriesHeld` event.
- `OrbinumClientProvider` takes `expectedGenesis`; without it, it pins the genesis its first
  connection finds, so a reconnect to a node serving another chain is refused.

### Security

- **Node answers are range-checked**: fee quotes, the fee schedule and account balances must
  be `u128` amounts (a boundary fee at most 100 % and never above its amount, a nonce a
  `u32`), refused rather than shown or signed against.
- **A reverted `EVM.call` or `EVM.create` is not ok**: its `TxResult` carries
  `EVM.ExecutedFailed` or `EVM.CreatedFailed`, though the extrinsic dispatched.
- **`signTransactionText` signs only for its chain**: given `expectedGenesis`, or through
  `genesisGuarded`, a transaction text whose `chain:` line names another genesis is refused.
- **Stricter call arguments**: pool ids, asset ids and memo lengths are `u32`, amounts `u128`
  (`slashHold`, `transferKeepAlive`, the fee reads, `boundaryFeeOf`), ML-DSA keys and
  signatures must be bytes.
- **Stricter dapp-facing guards**: `eth_sendTransaction` refuses `gasPrice` beside the EIP-1559
  caps, a priority fee above its cap, and a `nonce` or `gas` past 64 bits, and takes `to: null`
  as a deploy; `wallet_requestPermissions` refuses caveats; `eth_signTypedData_v4` takes
  exactly two params, a `primaryType` among its own `types`, and no `__proto__`,
  `constructor` or `prototype` type; signed text must be well-formed, with no bidirectional
  override or control character but tab and line breaks.
- **Discovery**: an EIP-6963 announcement is copied before it is checked, its icon must be a
  `data:image/` URI and its fields bounded; `window.orbinum.ethereum` is used only when it is
  a provider; a `timeoutMs` a timer cannot honour throws.
- **Foundation**: `formatBalance` renders zero and `formatAmountPlain` throws for decimals
  outside 0 to 255 (`getTokenInfo` takes 18 for a token declaring more); SS58 readers refuse
  hex; `hexToBigint` takes at most 256 bits; `isImplicitEvmAccount` requires hex;
  `verifyPath` answers false for a sparse path; `checkPqPaymentProof` throws a `TypeError`
  for a recipient or expectation wired wrong.

### Removed

- `MIN_SPEND_FEE`, `spendFeeFloor`, `privateCallMinFee`, `ShieldedPoolModule.minSpendFee`:
  the runtime no longer has a fixed spend fee.
- `ISMP_TREASURY_ACCOUNT` (`orb/ismp`): ISMP charges go to the treasury and the era's reward
  pool like any fee.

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
  of 2, 4 or 8 notes, the memo formats, private calls from keyless accounts.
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
  wallet root and belong to the wallet. This package keeps what anyone may compute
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
