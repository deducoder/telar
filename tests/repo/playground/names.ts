/** A readable name for a fixture or a scenario file: `ActionSheetFixture` reads `Action sheet`. */
export function readable(name: string): string {
	const words = name.replace(/Fixture$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
	return words.charAt(0).toUpperCase() + words.slice(1);
}
