<script lang="ts">
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let dialog = $state<HTMLDialogElement>();
	let day = $state<string | null>('2026-12-22');
	// Shown as soon as it is mounted: the browser gives the focus to the first control it finds at that moment
	const show = (node: HTMLDialogElement) => node.showModal();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<dialog bind:this={dialog} use:show style="width:400px;height:600px">
		<DatePicker id="day" label="Fecha de inicio" bind:value={day} />
		<button type="button" id="next">Seguir</button>
	</dialog>
	<output id="value">{day}</output>
</div>
