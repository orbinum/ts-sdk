import { PERBILL } from '../../../../direct/constants';

/** `Perbill` parts, an integer from 0 to 1e9 (`where` names it in errors). */
export function perbillArg(parts: number, where: string): number {
    if (!Number.isInteger(parts) || parts < 0 || parts > PERBILL) {
        throw new Error(`${where}: Perbill parts must be an integer from 0 to 1e9`);
    }
    return parts;
}
