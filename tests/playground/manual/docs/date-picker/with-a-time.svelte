<script lang="ts">
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';

	let day = $state<string | null>('2027-03-16');
	let time = $state<string | null>('10:30');
</script>

<div style="display:flex;flex-wrap:wrap;gap:20px 12px">
	<div style="flex:1 1 220px">
		<DatePicker label="Día de la visita" bind:value={day} />
	</div>
	<div style="flex:0 1 176px">
		<TimePicker label="Hora de la visita" bind:value={time} />
	</div>
</div>
