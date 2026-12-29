<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Days from '../../../../../components/Days/Days.svelte';

	const days = [
		{ short: 'Lu', name: 'Lunes' },
		{ short: 'Ma', name: 'Martes' },
		{ short: 'Mi', name: 'Miércoles' },
		{ short: 'Ju', name: 'Jueves' },
		{ short: 'Vi', name: 'Viernes' },
		{ short: 'Sá', name: 'Sábado' },
		{ short: 'Do', name: 'Domingo' }
	];
	const words = {
		none: 'Ningún día',
		all: 'Todos los días',
		range: (from: string, to: string) => `de ${from} a ${to}`,
		join: (parts: string[]) => new Intl.ListFormat('es').format(parts)
	};
	let value = $state<number[]>([]);
	let sent = $state(false);
</script>

<form style="display:flex;flex-direction:column;gap:20px;max-width:328px" onsubmit={(event) => { event.preventDefault(); sent = true; }}>
	<div style="display:flex;flex-direction:column;gap:8px">
		<Days label="Cuándo" {days} {words} bind:value />
		<p class="t-help t-help--error" role="status">{sent && !value.length ? 'Elige al menos un día.' : ''}</p>
	</div>
	<div><Button type="submit">Guardar</Button></div>
</form>
