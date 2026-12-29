<script lang="ts">
	import Switch from '../../../../../components/Switch/Switch.svelte';
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';

	let remind = $state(true);
	let time = $state<string | null>('08:00');
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<div class="t-group">
		<Switch label="Recordarme" detail="Un aviso cada día." bind:checked={remind} />
	</div>
	{#if remind}
		<TimePicker label="Hora del aviso" step={5} bind:value={time} />
	{/if}
</div>
