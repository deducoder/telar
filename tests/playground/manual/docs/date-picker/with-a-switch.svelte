<script lang="ts">
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let ends = $state(true);
	let last = $state<string | null>('2027-06-30');
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<div class="t-group">
		<Switch label="Tiene un último día" detail="Apagado, no termina." bind:checked={ends} />
	</div>
	{#if ends}
		<DatePicker label="Último día" bind:value={last} />
	{/if}
</div>
