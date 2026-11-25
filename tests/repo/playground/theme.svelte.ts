/** Where the mode a person chose is kept on this device: the Shell of every page and the manual use the same one. */
export const THEME_KEY = 'telar-playground-theme';

/**
 * The mode of a page of the playground, from the strongest to the weakest:
 * 1. `?theme=` of the address, for this view only: it is never saved, so a shared address does not overwrite the choice of the device.
 *    It lasts until the person presses the button, which is a choice and takes `theme` out of the address.
 * 2. The choice the person made, which `Theme` keeps on this device.
 * 3. The system (`prefers-color-scheme`), the first time and while nothing is chosen.
 * Call it while a component starts, and give `attrs` to `Theme` so the mode of the view reaches the page without being saved.
 */
export function playgroundTheme() {
	const param = new URLSearchParams(location.search).get('theme');
	let view = $state<'light' | 'dark' | undefined>(param === 'light' || param === 'dark' ? param : undefined);
	// `Theme` reads what is saved when it starts and writes every choice
	let choice = $state<'light' | 'dark' | undefined>(undefined);
	let system = $state(false);
	$effect(() => {
		const media = matchMedia('(prefers-color-scheme: dark)');
		system = media.matches;
		const change = () => (system = media.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});
	const mode = $derived(view ?? choice ?? (system ? 'dark' : 'light'));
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
		/** The mode the address asked for, while it holds: what a link has to carry to keep this view. Undefined once the person chooses. */
		get view() {
			return view;
		},
		/** For `Theme`: the mode of the view over the saved choice, without touching what is saved. */
		get attrs(): { 'data-theme'?: 'light' | 'dark' } {
			return view ? { 'data-theme': view } : {};
		},
		/** Chooses the other mode: it is saved, and the address stops deciding. */
		toggle() {
			choice = mode === 'dark' ? 'light' : 'dark';
			view = undefined;
			// The address stops asking: a reload or a copied address now means what the person chose
			const next = new URL(location.href);
			if (next.searchParams.has('theme')) {
				next.searchParams.delete('theme');
				history.replaceState(history.state, '', next);
			}
		}
	};
}
