<script lang="ts">
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	// A save that the server rejects for a day or for a time
	let { theme = 'light', of = 'day' }: { theme?: string; of?: string } = $props();
	let open = $state(true);
	let busy = $state(false);
	let error = $state<string>();
	function save() {
		busy = true;
		setTimeout(() => {
			busy = false;
			error = 'Ya está ocupado';
		}, 50);
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Reservar" closeLabel="Cerrar" doneLabel="Guardar" {busy} onsubmit={save}>
		<DatePicker id="day" name="day" label="Día" value="2026-12-22" error={of === 'day' ? error : undefined} />
		<TimePicker id="time" name="time" label="Hora" value="10:30" error={of === 'time' ? error : undefined} />
	</Sheet>
</div>
