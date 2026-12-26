<script lang="ts">
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<TimePicker label="Hora de inicio" error="Elige la hora en que empiezas." submitted />
	<TimePicker label="Hora de fin" optional="opcional" help="Vacía, no termina." value="21:00" />
	<TimePicker label="Primera hora" value="09:00" help="Este dato no se puede cambiar." disabled />
</div>
