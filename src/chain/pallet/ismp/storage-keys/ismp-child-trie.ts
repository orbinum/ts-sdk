import { toHex } from '../../../../foundation';

/**
 * The ISMP child trie prefix, identical on every `pallet-ismp` chain. Of Hyperbridge,
 * this trie is what is readable, not its global state: for the coprocessor
 * `ismp-grandpa` records `state_root = child_trie_root`
 * (`ismp-grandpa-2606.0.0/src/consensus.rs:142-150`; a stored commitment equals
 * Hyperbridge's `ismp.childTrieRoot` at that height). A GET for a global key such as
 * `Ismp::Nonce` is therefore unverifiable by construction, for any relayer.
 */
export const ISMP_CHILD_TRIE = toHex(new TextEncoder().encode(':child_storage:default:ISMPv2'));
