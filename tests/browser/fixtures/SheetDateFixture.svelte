<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let closed = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" onclose={() => (closed = true)}>
		<p>Lo de antes</p>
		<DatePicker id="day" label="Fecha de inicio" value="2026-12-22" />
	</Sheet>
	<output id="closed">{closed}</output>
</div>
