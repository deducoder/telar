<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { MediaQuery } from 'svelte/reactivity';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> {
		/** The mode the person chose. Undefined follows the system. */
		choice?: 'light' | 'dark';
		/** Where the choice is kept on this device. */
		storageKey: string;
		children: Snippet;
	}

	let { choice = $bindable(), storageKey, children, ...rest }: Props = $props();

	const system = new MediaQuery('prefers-color-scheme: dark');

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

	const mode = $derived(choice ?? (system.current ? 'dark' : 'light'));
</script>

<div class="telar" data-theme={mode} {...rest}>
	{@render children()}
</div>
