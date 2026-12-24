<script lang="ts">
	import Checkbox from '../../../components/Checkbox/Checkbox.svelte';
	import Choice from '../../../components/Choice/Choice.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let box = $state(true);
	let toggle = $state(true);
	let innerBox = $state(true);
	let innerToggle = $state(true);
	let pay = $state<string | null>('card');
</script>

{#snippet card()}<Checkbox name="dentro-casilla" label="Guardar la tarjeta" bind:checked={innerBox} /><div class="t-group"><Switch name="dentro-interruptor" label="Cobro automático" bind:checked={innerToggle} /></div>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<Checkbox name="casilla" label="Quiero la factura" bind:checked={box} />
		<Checkbox name="casilla-suelta" label="Quiero el recibo" checked />
		<div class="t-group">
			<Switch name="interruptor" label="Recibir avisos" bind:checked={toggle} />
			<Switch name="interruptor-suelto" label="Perfil visible" checked />
		</div>
		<Choice label="Forma de pago" name="pago" bind:value={pay} options={[{ value: 'card', label: 'Tarjeta', fields: card }, { value: 'cash', label: 'Efectivo' }]} />
		<button type="submit" class="t-btn">Guardar</button>
	</form>
	<output id="value">{JSON.stringify([box, toggle, innerBox, innerToggle])}</output>
</div>
