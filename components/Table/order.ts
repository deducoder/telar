const NAMES = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });

const none = (value: unknown) => value === undefined || value === null || value === '' || Number.isNaN(value);

/** Which of two values goes first: numbers and dates by what they are worth, and the rest as names, «Mesa 2» before «Mesa 10». */
function compare(a: unknown, b: unknown): number {
	if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
	if (typeof a === 'number' && typeof b === 'number') return a - b;
	return NAMES.compare(String(a), String(b));
}

/** The rows by one of their values, the other way with `down`. Those that have none go last both ways, and two that are worth the same keep their order. */
export function ordered<R>(rows: R[], value: (row: R) => unknown, down = false): R[] {
	return rows
		.map((row) => ({ row, of: value(row) }))
		.sort((a, b) => Number(none(a.of)) - Number(none(b.of)) || (none(a.of) ? 0 : compare(a.of, b.of) * (down ? -1 : 1)))
		.map(({ row }) => row);
}
