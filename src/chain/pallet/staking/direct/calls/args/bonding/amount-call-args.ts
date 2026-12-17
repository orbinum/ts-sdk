import { assertAmount } from '../../../../../shared';

/** `unbond` and `rebond` take the same positive `value`. */
export function amountCallArgs(value: bigint, where: string) {
    assertAmount(value, `${where}.value`);
    return { value };
}
