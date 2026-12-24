<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	// A sheet with `lines` before a day, or with a section that starts with one
	let { theme = 'light', lines = '1' }: { theme?: string; lines?: string } = $props();
	let open = $state(true);
	let closed = $state(false);
	let section = $state(false);
	let day = $state<string | null>('2026-12-22');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" onclose={() => (closed = true)}>
		{#each Array(Number(lines)) as _, i (i)}<p>Lo de antes</p>{/each}
		<DatePicker id="day" label="Fecha de inicio" value="2026-12-22" />
		{#if lines === '1'}<button type="button" id="open-section" onclick={() => (section = true)}>Sección</button>{/if}
	</Sheet>
	<Sheet bind:open={section} section title="Section" closeLabel="Close" backLabel="Back">
		<DatePicker id="inside" label="Fecha de fin" bind:value={day} />
	</Sheet>
	<button type="button" id="close-sheet" hidden onclick={() => (open = false)}>Close as a product does</button>
	<output id="closed">{closed}</output>
	<output id="value">{day}</output>
</div>
