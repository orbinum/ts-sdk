import type { FeeParameters } from '../../fee-parameters';

/** `FeeParametersSet { parameters }`, from `set_fee_parameters()`: governance set a new fee schedule. */
export type FeeParametersSetEvent = {
    parameters: FeeParameters;
};
