<script lang="ts">
	import { untrack } from 'svelte';
	import Avatar from '../../../components/Avatar/Avatar.svelte';

	/** `given` is what the product passes to `Avatar`, as JSON. */
	let { theme = 'light', given = '{}' }: { theme?: string; given?: string } = $props();
	let props = $state(untrack(() => ({ name: 'Ana Ruiz', ...JSON.parse(given) })));
	/** The product changes what it passes: `change({ src: '…' })`. */
	$effect(() => {
		Object.assign(window, { change: (next: object) => Object.assign(props, next) });
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<Avatar {...props} />
</div>
