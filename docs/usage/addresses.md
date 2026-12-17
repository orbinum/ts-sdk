# Addresses

## Public accounts

```ts
import { isSubstrateAddress, isEvmAddress, evmToSubstrate, formatBalance } from '@orbinum/ts-sdk';

isEvmAddress('0xabc…'); // → boolean
evmToSubstrate('0xabc…'); // → SS58 string
formatBalance(1_000_000_000_000n); // → human-readable
```

`isSubstrateAddress`, `isUnifiedAddress` and `substrateToEvm` take an optional
`ss58Prefix` and refuse an address encoded for another network.

## Payee addresses (`orbpq1`)

An `orbpq1…` address is the SHA3-256 hash of the payee's key bundle (its note version,
note owner and X-Wing key, 1265 bytes). A payer needs both: the address to check, the
bundle to encrypt to. `checkPqRecipient` accepts a bundle only if it hashes to the
address, so whoever hands the bundle over (a payment request, a contact list, a relay)
cannot substitute their own.

```ts
import { checkPqRecipient } from '@orbinum/ts-sdk';

const payee = checkPqRecipient('orbpq1…', bundleHex); // null: not this address's bundle
```

## Payment requests (`orbpay1:`)

An `orbpay1:` payment request is the text a payee shares: its `orbpq1` address and the
bundle that hashes to it, in one string a payer can scan or paste. `encodePqPaymentRequest`
refuses a bundle that is not the address's, and decoding checks the pair again.

## Post-quantum accounts

`pqAddress` is the 20-byte EVM address of a post-quantum public key, as the runtime
derives it: the key's account calls the EVM as this address. The `AccountKeys` pallet
binds the key (`bindKey`, an account's first key only), replaces it with the bound key's
consent (`rotateKey`, with `rotationNonce`), and turns classical signatures off for good
(`lockClassical`, `isClassicalLocked`). The key and its signatures stay in the wallet.
