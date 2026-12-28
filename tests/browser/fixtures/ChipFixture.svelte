<script lang="ts">
	import { untrack } from 'svelte';
	import Avatar from '../../../components/Avatar/Avatar.svelte';
	import Chip from '../../../components/Chip/Chip.svelte';

	/** `given` is what the product passes to `Chip`, as JSON, `wide` the room it has and `begins` what goes at its start. Something follows it in its line, as in a product. */
	let { theme = 'light', given = '{}', wide = '320', begins = '' }: { theme?: string; given?: string; wide?: string; begins?: '' | 'symbol' | 'avatar' | 'square' } = $props();
	let props = $state(untrack(() => ({ label: 'Activos', ...JSON.parse(given) })));
	let pressed = $state(untrack(() => props.pressed));
	const HEART = 'm480-120-58-52q-101-91-167-157T150-447.5Q111-500 95.500-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.500 90T810-447.500Q771-395 705-329T538-172l-58 52Z';
	let sent = $state(0);
	/** The product changes what it passes: `change({ disabled: true })`. */
	$effect(() => {
		Object.assign(window, { change: ({ pressed: next = pressed, ...rest }: Record<string, unknown>) => ((pressed = next), Object.assign(props, rest)) });
	});
</script>

{#snippet start()}{#if begins === 'symbol'}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={HEART} /></svg>{:else}<Avatar name="Ana Ruiz" shape={begins === 'square' ? 'square' : 'circle'} decorative />{/if}{/snippet}

<div class="telar" data-theme={theme} data-pressed={String(pressed)} data-sent={sent} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form id="box" style="display:flex;gap:8px;width:{wide}px" onsubmit={(event) => (event.preventDefault(), sent++)}>
		<Chip {...props} bind:pressed start={begins ? start : undefined} />
		<span id="next">|</span>
	</form>
</div>
