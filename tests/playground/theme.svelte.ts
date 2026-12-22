import { createContext, flushSync } from 'svelte';
import { changeTheme } from '../../components/Theme/Theme.svelte';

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
	// Read at once, so nothing is first drawn in the other mode (a screen of a device would load it)
	let system = $state(matchMedia('(prefers-color-scheme: dark)').matches);
	$effect(() => {
		const media = matchMedia('(prefers-color-scheme: dark)');
		system = media.matches;
		const change = () => (system = media.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});
	const mode = $derived(view ?? choice ?? (system ? 'dark' : 'light'));
	// Counts the times the bars of the browser are asked for their colour again, once a change of mode has ended
	let asked = $state(0);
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
		/**
		 * For `Theme`, as `{@attach theme.canvas}`: the document takes the background of the theme, so what the browser paints past
		 * the end of the page (the bounce of Safari, the area under its bars) is the theme's and not the white of the browser.
		 * `color-scheme` and the `theme-color` of the bars follow the mode too. The colour is read from the root of the theme,
		 * so it is always its `--surface`, whatever decided the mode.
		 */
		canvas(root: HTMLElement) {
			const html = document.documentElement;
			const meta = document.createElement('meta');
			meta.name = 'theme-color';
			document.head.append(meta);
			const paint = () => {
				html.style.colorScheme = mode;
				const surface = getComputedStyle(root).backgroundColor;
				html.style.backgroundColor = surface;
				meta.content = surface;
			};
			// Safari gives no colour to the root while a stylesheet of the head is still loading (the families): it is read again once they are in
			addEventListener('load', paint);
			$effect(() => {
				asked;
				paint();
			});
			return () => {
				removeEventListener('load', paint);
				html.style.removeProperty('background-color');
				html.style.removeProperty('color-scheme');
				meta.remove();
			};
		},
		/**
		 * Chooses the other mode: it is saved, and the address stops deciding. The page changes inside `changeTheme`, so it fades into the new
		 * one, and `button`, the one that was pressed, changes its icon as those of a pill do. The page is drawn again in the new mode inside
		 * the change, so the colour of the bars of Safari is asked for as it starts, and it is asked for again when it ends, so the bar of
		 * the status does not stay with the colour of the mode before.
		 */
		toggle(button?: Element | null) {
			changeTheme(() => {
				choice = mode === 'dark' ? 'light' : 'dark';
				view = undefined;
				// The address stops asking: a reload or a copied address now means what the person chose
				const next = new URL(location.href);
				if (next.searchParams.has('theme')) {
					next.searchParams.delete('theme');
					history.replaceState(history.state, '', next);
				}
				flushSync();
			}, button).then(() => asked++);
		}
	};
}

/**
 * The theme in use, from the frame of a page of the manual to its examples. `useTheme` gets the one the frame shares:
 * calling `playgroundTheme()` again would make a state of its own, which does not follow the button.
 */
export const [useTheme, shareTheme] = createContext<ReturnType<typeof playgroundTheme>>();
