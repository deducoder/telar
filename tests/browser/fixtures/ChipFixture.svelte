<script lang="ts">
	import { untrack } from 'svelte';
	import Chip from '../../../components/Chip/Chip.svelte';

	/** `given` is what the product passes to `Chip`, as JSON, and `wide` the room it has. Something follows it in its line, as in a product. */
	let { theme = 'light', given = '{}', wide = '320' }: { theme?: string; given?: string; wide?: string } = $props();
	let props = $state(untrack(() => ({ label: 'Activos', ...JSON.parse(given) })));
	let pressed = $state(untrack(() => props.pressed));
	let sent = $state(0);
	/** The product changes what it passes: `change({ disabled: true })`. */
	$effect(() => {
		Object.assign(window, { change: ({ pressed: next = pressed, ...rest }: Record<string, unknown>) => ((pressed = next), Object.assign(props, rest)) });
	});
</script>

<div class="telar" data-theme={theme} data-pressed={String(pressed)} data-sent={sent} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form id="box" style="display:flex;gap:8px;width:{wide}px" onsubmit={(event) => (event.preventDefault(), sent++)}>
		<Chip {...props} bind:pressed />
		<span id="next">|</span>
	</form>
</div>
