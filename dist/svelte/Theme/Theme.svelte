<script module lang="ts">
	export { changeTheme } from './theme-change';
</script>

<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> {
		/** The mode the person chose. Undefined leaves the mode to the nearest ancestor or the system. */
		choice?: 'light' | 'dark';
		/** Where the choice is kept on this device. */
		storageKey: string;
		children: Snippet;
	}

	let { choice = $bindable(), storageKey, children, ...rest }: Props = $props();

	function read(): 'light' | 'dark' | undefined {
		try {
			const saved = localStorage.getItem(storageKey);
			return saved === 'light' || saved === 'dark' ? saved : undefined;
		} catch {
			return undefined;
		}
	}

	if (choice === undefined) choice = read();

	$effect(() => {
		try {
			if (choice) localStorage.setItem(storageKey, choice);
			else localStorage.removeItem(storageKey);
		} catch {
			// The choice still holds for this visit
		}
	});
</script>

<div class="telar" data-theme={choice} {...rest}>
	{@render children()}
</div>
