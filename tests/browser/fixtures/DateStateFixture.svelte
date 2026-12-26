<script lang="ts">
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	// What a product can change of a day while its calendar is open (`window.set`), in a page longer than the window, with a menu next to it
	let { theme = 'light', value = '2026-12-22', wide = '328' }: { theme?: string; value?: string; wide?: string } = $props();
	// svelte-ignore state_referenced_locally
	const day = $state<{ value: string | null; disabled: boolean }>({ value, disabled: false });
	(window as unknown as { set: (next: Partial<typeof day>) => void }).set = (next) => Object.assign(day, next);
	let touched = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:3000px;padding:16px;box-sizing:border-box;position:relative">
	<form>
		<div style="width:{wide}px;max-width:100%"><DatePicker id="day" label="Fecha de inicio" name="day" disabled={day.disabled} bind:value={day.value} /></div>
	</form>
	<div style="position:absolute;top:16px;left:600px"><Menu label="Opciones" items={[{ value: 'a', label: 'Uno' }, { value: 'b', label: 'Dos' }]}>{#snippet trigger()}Opciones{/snippet}</Menu></div>
	<button type="button" id="far" style="position:absolute;top:1200px;left:600px" onclick={() => touched++}>Lejos</button>
	<output id="value">{day.value}</output>
	<output id="touched">{touched}</output>
</div>
