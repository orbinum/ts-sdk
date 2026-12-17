import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../client/types';
import type { SubstrateClient } from '../../../substrate/client';
import type { SubmitOptions } from '../../../tx';
import {
    bond,
    bondExtra,
    chill,
    deregisterValidator,
    kick,
    nominate,
    payoutStakers,
    payoutStakersByPage,
    purgeKeys,
    rebond,
    setKeys,
    setPayee,
    unbond,
    validate,
    withdrawUnbonded,
} from './calls';
import { pendingPayouts, readAutoPayout, readNominatorsOf } from './payouts';
import {
    readAdmission,
    readEraPoints,
    readExposure,
    readNominationsQuota,
    readStakingAccount,
    readStakingConfig,
} from './storage';
import type {
    Admission,
    AutoPayoutStatus,
    Backer,
    ExposureOverview,
    PendingPayout,
    RewardDestination,
    SessionKeysWithProof,
    StakingAccount,
    StakingConfig,
    ValidatorPrefs,
} from './types';

/** Staking, session keys and the validator set bound to one client: a facade over the reads, the payout scans and the calls. */
export class StakingModule {
    constructor(private readonly substrate: SubstrateClient) {}

    account(stash: string): Promise<StakingAccount> {
        return readStakingAccount(this.substrate, stash);
    }

    config(): Promise<StakingConfig> {
        return readStakingConfig(this.substrate);
    }

    admission(stash: string): Promise<Admission> {
        return readAdmission(this.substrate, stash);
    }

    eraPoints(era: number, stash: string): Promise<{ points: number; total: number }> {
        return readEraPoints(this.substrate, era, stash);
    }

    exposure(era: number, stash: string): Promise<ExposureOverview | null> {
        return readExposure(this.substrate, era, stash);
    }

    nominatorsOf(era: number, validator: string): Promise<Backer[]> {
        return readNominatorsOf(this.substrate, era, validator);
    }

    nominationsQuota(balance: bigint): Promise<number> {
        return readNominationsQuota(this.substrate, balance);
    }

    autoPayout(): Promise<AutoPayoutStatus> {
        return readAutoPayout(this.substrate);
    }

    pendingPayouts(validators: string[], eras: number[]): Promise<PendingPayout[]> {
        return pendingPayouts(this.substrate, validators, eras);
    }

    bond(
        value: bigint,
        payee: RewardDestination,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return bond(this.substrate, value, payee, signer, options);
    }

    bondExtra(value: bigint, signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return bondExtra(this.substrate, value, signer, options);
    }

    unbond(value: bigint, signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return unbond(this.substrate, value, signer, options);
    }

    rebond(value: bigint, signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return rebond(this.substrate, value, signer, options);
    }

    withdrawUnbonded(signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return withdrawUnbonded(this.substrate, signer, options);
    }

    setPayee(
        payee: RewardDestination,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setPayee(this.substrate, payee, signer, options);
    }

    nominate(
        targets: string[],
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return nominate(this.substrate, targets, signer, options);
    }

    validate(
        prefs: ValidatorPrefs,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return validate(this.substrate, prefs, signer, options);
    }

    chill(signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return chill(this.substrate, signer, options);
    }

    kick(
        nominators: string[],
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return kick(this.substrate, nominators, signer, options);
    }

    payoutStakers(
        validator: string,
        era: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return payoutStakers(this.substrate, validator, era, signer, options);
    }

    payoutStakersByPage(
        validator: string,
        era: number,
        page: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return payoutStakersByPage(this.substrate, validator, era, page, signer, options);
    }

    setKeys(
        keys: SessionKeysWithProof,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setKeys(this.substrate, keys, signer, options);
    }

    purgeKeys(signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return purgeKeys(this.substrate, signer, options);
    }

    deregisterValidator(signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return deregisterValidator(this.substrate, signer, options);
    }
}
