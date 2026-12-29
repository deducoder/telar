<script lang="ts">
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<TimePicker label="Visita" value="10:15" step={15} min="09:00" max="18:00" help="De 09:00 a 18:00, cada 15 minutos." />
	<TimePicker label="Visita de la mañana" value="09:30" step={30} min="09:00" max="12:00" help="De 09:00 a 12:00, cada 30 minutos." />
</div>
