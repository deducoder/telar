import { useTheme } from '../theme.svelte';

/** The mode of one example, apart from the page: the one of the page until its button changes it, and again once the page changes its own. */
export function ownMode() {
	const page = useTheme();
	let mode = $state<'light' | 'dark'>();
	$effect(() => {
		void page.mode;
		mode = undefined;
	});
	return {
		/** None while it follows the page. */
		get now() {
			return mode;
		},
		toggle: () => void (mode = (mode ?? page.mode) === 'dark' ? 'light' : 'dark'),
		reset: () => void (mode = undefined)
	};
}
