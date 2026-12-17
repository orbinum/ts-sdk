/**
 * The deepest a request may nest: a request is one flat object, and `JSON.parse` recurses
 * once per level, so a deep input within `MAX_INPUT` would overflow the module's stack and
 * end it with no answer at all.
 */
export const MAX_DEPTH = 8;
