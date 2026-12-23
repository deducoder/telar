<script lang="ts">
	import Field from '../../../components/Field/Field.svelte';
	import TextArea from '../../../components/TextArea/TextArea.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let sent = $state('');
	let shown = $state(true);
	let name = $state<string | null>('Ana');

	const send = (event: SubmitEvent) => {
		event.preventDefault();
		sent += `${(event.currentTarget as HTMLFormElement).id} `;
	};
</script>

<!-- Forms with their button right under a field with no help: its error moves the button. Its height is less than what the error takes -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	{#if shown}
		<form id="text" onsubmit={send}>
			<Field label="Código" value="NADA" error="Ese código no existe." />
			<button type="submit" style="display:block;height:20px">Enviar</button>
		</form>
	{/if}
	<form id="number" onsubmit={send}>
		<Field label="Monto" type="money" invalidText={() => 'Escribe una cantidad, como 1,250.00.'} />
		<button type="submit" style="display:block;height:20px">Enviar</button>
	</form>
	<form id="area" onsubmit={send}>
		<TextArea label="Dirección" value="Centro" error="Escribe la calle y el número." />
		<button type="submit" style="display:block;height:20px">Enviar</button>
	</form>
	<div id="saved">
		<Field label="Nombre" error={name ? undefined : 'Escribe el nombre.'} bind:value={name} />
		<button type="button" style="display:block;height:20px" onclick={() => (name = null)}>Guardar</button>
	</div>
	<button type="button" id="hide" onclick={() => (shown = false)}>Quitar</button>
	<a href="#saved" id="link" style="align-self:flex-start">Arrástrame</a>
	<output id="sent">{sent}</output>
</div>
