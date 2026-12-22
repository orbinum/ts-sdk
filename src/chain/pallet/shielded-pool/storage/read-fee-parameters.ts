import { assertU32 } from '../../../../protocol/bound/fields/ints';
import type { SubstrateClient } from '../../../substrate/client';
import type { FeeParameters } from '../types/fee-parameters';
import { u128FromNode } from '../../shared/answers';
import { shieldedPoolReads } from './shielded-pool-reads';

const PPM = 1_000_000;

/** The fee schedule in force (`ShieldedPoolRuntimeApi.fee_parameters`), refused when the node answers a boundary fee above 100 % or an amount out of range. */
export async function readFeeParameters(substrate: SubstrateClient): Promise<FeeParameters> {
    const p = await shieldedPoolReads(substrate).apis.ShieldedPoolRuntimeApi.fee_parameters({
        at: 'best',
    });
    const boundaryFee = p.boundary_fee;
    assertU32(boundaryFee, 'readFeeParameters.boundaryFee');
    if (boundaryFee > PPM) {
        throw new Error('readFeeParameters.boundaryFee: the node answered more than 100 %');
    }
    return {
        storageWeight: u128FromNode(p.storage_weight, 'readFeeParameters.storageWeight'),
        boundaryFee,
        boundaryFeeCap: u128FromNode(p.boundary_fee_cap, 'readFeeParameters.boundaryFeeCap'),
    };
}
