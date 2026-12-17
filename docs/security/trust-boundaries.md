# Trust boundaries

## The custody boundary

**This SDK holds no keys.** Nothing here derives or handles a spending key. A dapp, a
script or an automation talks to the chain and asks an Orbinum wallet to pay; the wallet
owns the custody. A package anyone can install is the wrong place for a spending key, so
the code that touches one is not in this package at all — it lives in the wallet, behind
the wallet's own trust boundary.

It is deliberately incomplete: it cannot build or spend a note, because doing so needs the
wallet root. (It opens one memo only to verify a payment, with the one-time key a payer's
proof carries.) Those operations live in the Orbinum wallet (`@orbinum/wallet-sdk`), not
here:

- key derivation and the vault;
- note construction, memo sealing and rescan;
- locally built Merkle paths and witness assembly;
- proving, the spend's digest and its work;
- post-quantum transaction signatures.

What stays here is what anyone may compute or check: shielding, reads, addresses, payment
proofs and the path check `verifyPath`. A dapp or a script composes a payment (an address,
an amount) with this SDK and routes the spend through a wallet.

A sovereign program that custodies its own seed is a wallet, not a consumer of this SDK,
and belongs on the wallet's side of that line.

## The node

The SDK talks to a node it does not control, and checks what it is told:

- **The chain is pinned.** `expectedGenesis` (in `OrbinumClient.connect`) refuses a node
  serving another chain; without it the node's own genesis is pinned at connect. Every
  signed submit hands the signer only transactions for that chain, so a node reset or
  swapped under a running session gets no signature valid elsewhere.
  `signAndSubmitTx(tx, signer, expectedGenesis, options)` requires the genesis, and a text
  signer used outside the client must be given its `expectedGenesis`.
- **Answers are bounded and checked before use.** JSON-RPC bodies are read up to a cap
  (`maxResponseBytes`, 64 MiB by default). EVM RPC answers must match the request id, and
  their error text is stripped of control characters. The privacy RPC's roots, proofs,
  nullifier statuses and pool stats are refused unless canonical and well-formed. A public
  balance that is not an `AccountInfo` throws.
- **Ranges are bounded.** `ismp.events` (`ismp_queryEvents`) refuses a reversed or
  oversized range and asks in chunks the node serves.
- **The runtime is checked.** `connect` refuses a runtime older than `MIN_SPEC_VERSION`.

What it cannot check is the node's honesty about state: a payment check believes the node
that answers it (see [Before you ship it](../usage/payment-proofs.md#before-you-ship-it)).

## Addresses

`checkPqRecipient` accepts a key bundle only if it hashes to the `orbpq1` address, so
whoever relays the bundle cannot substitute their own. Address checks take an optional
`ss58Prefix` and refuse an address encoded for another network.
