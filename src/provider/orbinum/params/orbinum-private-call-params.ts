import type { HexString, PlanckString } from '../../values';
import type { OrbinumPrivateCallStep } from './orbinum-private-call-step';

/**
 * `orbinum_privateCall`: contract calls paid from the account's shielded balance, which
 * no one can tie to the account. The wallet spends a note of `amount` (at least the
 * steps' values combined) to a call account, an address of the wallet's own that no one
 * can tie to it either, whose key signs the call; the account makes each step in order
 * (1 to 8, `PRIVATE_CALL_MAX_STEPS`, each with at most 16 KiB of calldata). The ORB the
 * account holds afterwards comes back as a new private note, and anything else (tokens,
 * a position) stays with the account. If a step fails, or less than `minReturn` comes
 * back, every step is undone and `amount` comes back, but the fee is paid either way,
 * so the wallet simulates the steps before the user approves. `account` reuses a call
 * account of the wallet's (one a receipt named), to act again on what it holds, and
 * needs a `minReturn` of at least 1; the wallet refuses one it does not own. Without it the wallet uses a fresh one. The
 * wallet chooses the note, the gas, the fee and the deadline.
 */
export interface OrbinumPrivateCallParams {
    steps: OrbinumPrivateCallStep[];
    amount: PlanckString;
    minReturn: PlanckString;
    account?: HexString;
}
