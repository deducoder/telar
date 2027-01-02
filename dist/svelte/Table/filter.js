/** The option of a row in a filter. A state is known by its name. */
function optionOf(row, { key, of }) {
    if (of)
        return of(row);
    const value = row[key];
    return String(value && typeof value === 'object' && 'label' in value ? value.label : value);
}
/** The filters that have something chosen. */
export const filtersOn = (filters, chosen) => filters.filter((one) => chosen[one.key] != null);
/** The rows that all of the filters leave. */
export function leftBy(rows, filters, chosen) {
    const on = filtersOn(filters, chosen);
    return on.length ? rows.filter((row) => on.every((one) => optionOf(row, one) === chosen[one.key])) : rows;
}
