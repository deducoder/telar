<script lang="ts">
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';

	let time = $state<string | null>('17:20');
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<TimePicker label="Hora de salida" hourCycle={12} bind:value={time} />
	<span class="t-help">Lo que recibe el producto: {time ?? 'nada'}</span>
</div>
