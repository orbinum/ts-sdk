/**
 * How landed a payment must be: `finalized` (the default), in a block no reorg reverts;
 * or `best`, faster, but a reorg can drop it and let the payer spend the same notes
 * again, so only for amounts you can lose.
 */
export type Finality = 'finalized' | 'best';
