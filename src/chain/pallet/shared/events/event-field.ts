/** A field of `data` by name, or by its position among the event's fields. */
export function eventField(data: Record<string, unknown>, index: number, name: string): unknown {
    if (name in data) return data[name];
    return Array.isArray(data) ? data[index] : data[String(index)];
}
