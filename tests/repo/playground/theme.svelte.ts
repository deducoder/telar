/** Where the mode a person chose is kept on this device: the Shell of every page and the manual use the same one. */
export const THEME_KEY = 'telar-playground-theme';

/**
 * The mode of a page of the playground. The address can ask for one (`&theme=dark`, the links of the pages carry it); without it the
 * first time follows the system, and once it is chosen `Theme` keeps it on this device. Call it while a component starts.
 */
export function playgroundTheme() {
	const asked = new URLSearchParams(location.search).get('theme');
	let choice = $state<'light' | 'dark' | undefined>(asked === 'light' || asked === 'dark' ? asked : undefined);
	let system = $state(false);
	$effect(() => {
		const media = matchMedia('(prefers-color-scheme: dark)');
		system = media.matches;
		const change = () => (system = media.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});
	const mode = $derived(choice ?? (system ? 'dark' : 'light'));
	return {
		get choice() {
			return choice;
		},
		set choice(value) {
			choice = value;
		},
		get mode() {
			return mode;
		},
		/** Chooses the other mode. */
		toggle() {
			choice = mode === 'dark' ? 'light' : 'dark';
		}
	};
}
