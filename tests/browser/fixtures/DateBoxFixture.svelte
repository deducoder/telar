<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Question from './Question.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	// A day inside a box that is not a sheet: the panel of a desktop with `lines` before it, the `wide` dialog a detail opens in, a question, or a
	// narrow box of the product that is only `fixed`, with another one over it. `bar` is one of the page, at the bottom of the window
	let { theme = 'light', box = 'panel', lines = '14', bar }: { theme?: string; box?: string; lines?: string; bar?: string } = $props();
	let open = $state(true);
	let day = $state<string | null>('2026-12-22');
</script>

{#snippet field()}<DatePicker id="day" label="Fecha de inicio" bind:value={day} />{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh;display:flex;justify-content:flex-end">
	{#if box === 'dialog'}
		<Question bind:open title="Title" message={field} yes="Confirm" no="Cancel" />
	{:else if box === 'fixed'}
		<div id="box" style="position:fixed;top:40px;right:24px;width:240px">{@render field()}</div>
		<div id="cover" style="position:fixed;top:480px;right:24px;width:60px;height:60px"></div>
	{:else if box === 'wide'}
		<Dialog bind:open label="Detail" width={560}>{#snippet header()}<h2>Title</h2>{/snippet}{@render field()}</Dialog>
	{:else}
		<SidePanel bind:open label="Detail">
			{#snippet header()}<h2>Title</h2>{/snippet}
			{#each Array(Number(lines)) as _, i (i)}<p style="margin:0">Lo de antes</p>{/each}
			{@render field()}
		</SidePanel>
	{/if}
	{#if bar}<nav class="t-tabbar" style="position:fixed;bottom:8px;left:16px;right:16px"></nav>{/if}
	<button type="button" id="close-box" hidden onclick={() => (open = false)}>Close as a product does</button>
	<output id="value">{day}</output>
</div>
