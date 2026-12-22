import { kbAdd } from '../field/kb-add';
import { kbMul } from '../field/kb-mul';
import { MDS_FIRST_ROW, ROUND_CONSTANTS } from './poseidon1-constants';

/**
 * The protocol's permutation: Poseidon1 over KoalaBear, width 24, as `orbinum/crypto` and
 * the runtime's AIRs run it. Each round adds its 24 constants; a full round cubes every
 * element, a partial round only the first; then the circulant MDS layer
 * `out[i] = Σ_j MDS[i][j] · s[j]`, `MDS[i][j] = row[(j - i) mod 24]`, expanded once.
 * Order: 4 full, 40 partial, 4 full rounds. Takes and returns 24 canonical elements;
 * throws on any other input, since a reduced value would hash as another.
 */
const WIDTH = 24;
const HALF_FULL_ROUNDS = 4;
const PARTIAL_ROUNDS = 40;

const cube = (x: number) => kbMul(kbMul(x, x), x);

const MDS: readonly (readonly number[])[] = Array.from({ length: WIDTH }, (_row, i) =>
    Array.from({ length: WIDTH }, (_col, j) => MDS_FIRST_ROW[(j - i + WIDTH) % WIDTH]!)
);

function mds(s: number[]): number[] {
    const out: number[] = Array.from({ length: WIDTH }, () => 0);
    for (let i = 0; i < WIDTH; i++) {
        const row = MDS[i]!;
        let acc = 0;
        for (let j = 0; j < WIDTH; j++) acc = kbAdd(acc, kbMul(row[j]!, s[j]!));
        out[i] = acc;
    }
    return out;
}

export function poseidon1Permute(input: readonly number[]): number[] {
    if (input.length !== WIDTH) throw new RangeError('poseidon1: the state is 24 elements');
    let s = input.map((x) => {
        if (!Number.isInteger(x) || x < 0 || x >= 0x7f00_0001) {
            throw new RangeError('poseidon1: a state element is not a canonical KoalaBear element');
        }
        return x;
    });
    let round = 0;
    const full = () => {
        const rc = ROUND_CONSTANTS[round++]!;
        s = mds(s.map((x, i) => cube(kbAdd(x, rc[i]!))));
    };
    for (let r = 0; r < HALF_FULL_ROUNDS; r++) full();
    for (let r = 0; r < PARTIAL_ROUNDS; r++) {
        const rc = ROUND_CONSTANTS[round++]!;
        s = s.map((x, i) => kbAdd(x, rc[i]!));
        s[0] = cube(s[0]!);
        s = mds(s);
    }
    for (let r = 0; r < HALF_FULL_ROUNDS; r++) full();
    return s;
}
