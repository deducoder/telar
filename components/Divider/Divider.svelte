<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLAttributes } from 'svelte/elements';

	/** A line that separates two groups. It brings no margin: the space is of where it goes. */
	interface Props extends Omit<HTMLAttributes<HTMLHRElement>, 'class' | 'children'> {}

	let { ...rest }: Props = $props();
</script>

<hr {...rest} class="t-divider" />
