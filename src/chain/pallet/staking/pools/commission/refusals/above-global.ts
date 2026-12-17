import { PERBILL } from '../../../direct/constants';
import type { CommissionContext } from '../commission-context';

/** Whether `parts` exceed `GlobalMaxCommission` (100 % when governance set none). */
export const aboveGlobal = (ctx: CommissionContext, parts: number) =>
    parts > (ctx.globalMax ?? PERBILL);
