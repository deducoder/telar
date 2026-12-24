<script lang="ts">
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';

	let day = $state<string | null>(null);
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<DatePicker label="Primer día" help="El día en que empiezas." bind:value={day} />
	<span class="t-help">Lo que recibe el producto: {day ?? 'nada'}</span>
</div>
