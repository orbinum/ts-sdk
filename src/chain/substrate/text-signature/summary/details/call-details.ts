import { compactBn, u128, u32 } from '@polkadot-api/substrate-bindings';
import { ML_DSA_44 } from '../../../../../foundation/address';
import { DIGEST_BYTES } from '../../../../../foundation/crypto';
import type { CallName } from '../../call-name';
import { accountText, keyText } from '../fields';
import type { Line } from '../fields';
import { formatOrb, textHashFingerprint } from '../format';
import { byteVec, SCALE_SIZE } from '../scale';
import { poolLine } from './pool-line';
import { poolsDetails } from './pools-details';
import { shieldTextLines } from './shield-text-lines';
import { stakingDetails } from './staking-details';

const { ARGS, ACCOUNT_ID, U32, U128 } = SCALE_SIZE;

const yesNo = (flag: boolean) => (flag ? 'yes' : 'no');

/**
 * The lines of a call a text signature may authorise, or null for any other call (as
 * the runtime's `summary::details`): transfers (an `AccountId32` then a compact
 * balance; `transfer_all` then `keep_alive`); ORB shields (amount, then the
 * note owner's and the memo's fingerprints) and fee claims, a `u32` asset (0 only) then
 * a `u128` amount; the staking and nomination pool calls, and
 * `PrivateStaking.set_private` (a pool root opening its pool to private members), a
 * `u32` pool then a `bool`; `Session.set_keys`, the Aura then the GRANDPA key;
 * `System.remark`, its length and fingerprint; `AccountKeys.bind_key`, the key's scheme
 * and fingerprint (its proof, the key's own signature, moves nothing);
 * `AccountKeys.rotate_key`, that it replaces the account's key, then the new key's scheme
 * and fingerprint (its proof and the bound key's consent are signatures);
 * `AccountKeys.lock_classical`, what it costs; and calls with nothing to show
 * (`Session.purge_keys`, `ValidatorSet.deregister_validator`).
 */
export function callDetails(call: Uint8Array, { pallet, call: fn }: CallName): Line[] | null {
    const args = call.slice(ARGS);
    const recipient = (): Line => ['to', accountText(args)];
    switch (`${pallet}.${fn}`) {
        case 'Balances.transfer_allow_death':
        case 'Balances.transfer_keep_alive':
            return [recipient(), ['amount', formatOrb(compactBn.dec(args.slice(ACCOUNT_ID)))]];
        case 'Balances.transfer_all':
            return [recipient(), ['amount', 'all'], ['keep alive', yesNo(args[ACCOUNT_ID] === 1)]];
        case 'ShieldedPool.shield': {
            if (u32.dec(args) !== 0) return null;
            const hiddenOwner = U32 + U128;
            return shieldTextLines({
                amount: u128.dec(args.slice(U32)),
                hiddenOwner: args.slice(hiddenOwner, hiddenOwner + DIGEST_BYTES),
                encryptedMemo: byteVec(args.slice(hiddenOwner + DIGEST_BYTES)),
            });
        }
        case 'ShieldedPool.claim_fees':
            return u32.dec(args) === 0 ? [['amount', formatOrb(u128.dec(args.slice(U32)))]] : null;
        case 'Session.set_keys':
            return [
                ['aura key', keyText(args)],
                ['grandpa key', keyText(args, ACCOUNT_ID)],
            ];
        case 'System.remark': {
            const remark = byteVec(args);
            return [
                ['length', `${remark.length} bytes`],
                ['remark', textHashFingerprint(remark)],
            ];
        }
        case 'PrivateStaking.set_private': {
            const enabled = args[U32];
            if (args.length !== U32 + 1 || (enabled !== 0 && enabled !== 1)) return null;
            return [poolLine(args), ['private members', enabled === 1 ? 'on' : 'off']];
        }
        case 'AccountKeys.bind_key': {
            const { scheme, publicKeyBytes, signatureBytes } = ML_DSA_44;
            const proofAt = 1 + publicKeyBytes;
            if (
                args.length !== proofAt + 1 + signatureBytes ||
                args[0] !== scheme ||
                args[proofAt] !== scheme
            ) {
                return null;
            }
            return [
                ['scheme', 'ML-DSA-44'],
                ['key', textHashFingerprint(args.slice(1, proofAt))],
            ];
        }
        case 'AccountKeys.rotate_key': {
            const { scheme, publicKeyBytes, signatureBytes } = ML_DSA_44;
            const proofAt = 1 + publicKeyBytes;
            const consentAt = proofAt + 1 + signatureBytes;
            if (
                args.length !== consentAt + 1 + signatureBytes ||
                args[0] !== scheme ||
                args[proofAt] !== scheme ||
                args[consentAt] !== scheme
            ) {
                return null;
            }
            return [
                ['replaces', "this account's post-quantum key"],
                ['scheme', 'ML-DSA-44'],
                ['key', textHashFingerprint(args.slice(1, proofAt))],
            ];
        }
        case 'AccountKeys.lock_classical':
            return args.length === 0
                ? [['classical key', 'stops signing for this account, for good']]
                : null;
        case 'Session.purge_keys':
        case 'ValidatorSet.deregister_validator':
            return [];
        default:
            if (pallet === 'Staking') return stakingDetails(args, fn);
            if (pallet === 'NominationPools') return poolsDetails(args, fn);
            return null;
    }
}
