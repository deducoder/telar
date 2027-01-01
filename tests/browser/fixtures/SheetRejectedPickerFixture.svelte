<script lang="ts">
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';
	import { product } from '../product';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	// A save that the server rejects for a day or for a time
	let { theme = 'light', of = 'day' }: { theme?: string; of?: string } = $props();
	let open = $state(true);
	let busy = $state(false);
	let error = $state<string>();
	/** The product shows the error and takes the person to its field. */
	async function save(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		await product();
		busy = false;
		error = 'Ya está ocupado';
		document.getElementById(of)!.focus({ preventScroll: true });
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open label="Reservar" {busy}>
		{#snippet header()}<SheetTaskHead title="Reservar" close="Cerrar" onclose={() => (open = false)} done="Guardar" form="book" {busy} />{/snippet}
		<form id="book" onsubmit={save}>
		<DatePicker id="day" name="day" label="Día" value="2026-12-22" error={of === 'day' ? error : undefined} />
		<TimePicker id="time" name="time" label="Hora" value="10:30" error={of === 'time' ? error : undefined} />
		</form>
	</Sheet>
</div>
