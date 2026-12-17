# Connect a dapp to Orbinum Wallet

`@orbinum/ts-sdk/provider` is what a dapp needs to talk to the wallet, and nothing else: it
loads no peer, so a dapp that only talks to the wallet does not need `polkadot-api`.

The wallet gives every account two names for **one account and one balance**:

- the **substrate** address (SS58), which is the EVM address followed by 12 zero bytes;
- the **EVM** address (`0x…`), which calls contracts.

Every payment and every signature is approved by the user in the wallet.

## `window.orbinum`

For what EIP-1193 has no words for: public ORB transfers, private payments, private calls.

```ts
import { waitForOrbinumProvider, providerRpcErrorOf } from '@orbinum/ts-sdk/provider';

const orbinum = await waitForOrbinumProvider(); // null: the wallet is not installed
if (!orbinum) return showInstallLink();

const [account] = await orbinum.request({ method: 'orbinum_requestAccounts' });
// account.substrate: '5…', account.evm: '0x…'

// A public payment, from the substrate account. Amounts are planck, as strings.
const paid = await orbinum.request({
    method: 'orbinum_transfer',
    params: { to: merchantSs58, value: String(15n * 10n ** 17n) }, // 1.5 ORB
});

// A private payment: nothing on chain ties it to the payer. The proof goes to your
// backend, which checks it with verifyPqPaymentProof (see payment-proofs.md).
const { paymentProof } = await orbinum.request({
    method: 'orbinum_privateTransfer',
    params: { to: 'orbpq1…', bundle, value: String(10n ** 18n) }, // bundle: the payee's key bundle
});

// Contract calls paid from the shielded balance, each run from its own keyless call account.
// What comes back returns to the wallet as a private note.
const receipt = await orbinum.request({
    method: 'orbinum_privateCall',
    params: { steps: [{ target, input: calldata, value: '0' }], amount, minReturn },
});
```

| Method | What it does | Asks the user |
| --- | --- | --- |
| `orbinum_requestAccounts` | connects publicly; resolves to the accounts | once per site |
| `orbinum_requestPrivateConnection` | connects privately: the site sees no account (`permissions.connection === 'private'`) | once per site |
| `orbinum_privacyAddress` | the account's `orbpq1` address, its key bundle and its `orbpay1:` payment request, once the site has the `privacy` permission; else `null` | no |
| `orbinum_accounts`, `orbinum_chain`, `orbinum_permissions` | reads what this site may see | no |
| `orbinum_requestPermissions` | `{ privacy: true }`: shares the `orbpq1` address (in the accounts, and `orbinum_privacyAddress`) | once per site |
| `orbinum_transfer` | public ORB transfer from the substrate account | every time |
| `orbinum_privateTransfer` | private payment to an `orbpq1` address and the key bundle its owner shared (`{to, bundle, value}`); resolves with an `orbproof1:` proof. Any site may ask, connected or not; the recipient learns nothing of who paid | every time |
| `orbinum_privateCall` | EVM calls paid privately (1–8 steps). The fee is paid even if a step fails, so the wallet simulates first | every time |
| `orbinum_signMessage` | the account signs `<Bytes>message</Bytes>` with its own key — EIP-191 for an Orbinum Wallet account (`scheme: 'eip191'`) | every time |

Events: `accountsChanged` and `permissionsChanged` when what the site may see changes,
`disconnect` when the wallet goes away.

## viem, ethers, any EIP-1193 library

The wallet's EVM provider is announced through EIP-6963 as `network.orbinum.wallet`. Find
it by that, not through `window.ethereum`, which another wallet may hold:

```ts
import { createWalletClient, custom } from 'viem';
import { getOrbinumEip1193Provider } from '@orbinum/ts-sdk/provider';

const provider = await getOrbinumEip1193Provider();
const client = createWalletClient({ transport: custom(provider!) });
const [address] = await client.requestAddresses();
await client.writeContract({ address: token, abi, functionName: 'transfer', args, account: address });
```

It answers the account, chain, `eth_sendTransaction`, `personal_sign`,
`eth_signTypedData_v4` and `wallet_switchEthereumChain` methods itself, and forwards a
fixed list of public reads (`ORBINUM_EIP1193_METHODS.reads`) to its node. Any other method
is refused with 4200.

## Errors

Both providers reject with the same codes. `providerRpcErrorOf(error)` reads them, whether
the error is a class or the plain `{ code, message }` that crossed the page.

| Code | `PROVIDER_ERROR_CODES` | Meaning |
| --- | --- | --- |
| 4001 | `userRejected` | the user declined |
| 4100 | `unauthorized` | the address is not the connected account, or the request lacks the permission |
| 4200 | `unsupportedMethod` | the wallet does not answer that method |
| 4900 / 4901 | `disconnected` / `chainDisconnected` | the wallet cannot reach the chain |
| 4902 | `unrecognizedChain` | `wallet_switchEthereumChain` to a chain it does not offer |
| -32603 | `internal` | the request failed in the wallet; with `data.txHash`, a payment whose outcome is unknown: do not retry |
| -32602 | `invalidParams` | malformed params (the guards, e.g. `isOrbinumTransferParams`, check them before sending) |
