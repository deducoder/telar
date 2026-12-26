<script lang="ts">
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<DatePicker label="Primer día" error="Elige el día en que empiezas." submitted />
	<DatePicker label="Último día" optional="opcional" help="Vacío, no termina." value="2027-06-30" />
	<DatePicker label="Alta" value="2026-01-15" help="Este dato no se puede cambiar." disabled />
</div>
