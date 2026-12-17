/** UTF-8 length of `text`. */
export const utf8Length = (text: string): number => new TextEncoder().encode(text).length;
