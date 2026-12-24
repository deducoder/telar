<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	let { theme = 'light', start = 'card' }: { theme?: string; start?: string | null } = $props();
	let pay = $state<string | null>(start);
	let notices = $state(['mail']);
	let number = $state<string | null>('4111');
	let clabe = $state<string | null>('0021');
	let phone = $state<string | null>('55 1234 5678');
	let account = $state<string | null>(null);
</script>

{#snippet card()}<Field label="Número de tarjeta" name="numero" bind:value={number} /><div class="t-group"><Switch label="Guardar la tarjeta" name="guardar" value="card" /></div>{/snippet}
{#snippet transfer()}<Field label="CLABE" name="clabe" bind:value={clabe} />{/snippet}
{#snippet call()}<Field label="Teléfono" name="telefono" bind:value={phone} />{/snippet}
{#snippet locked()}<Field label="Motivo" name="motivo" value="Lo pide tu contrato" />{/snippet}
{#snippet company()}<Field label="Nombre de la empresa" name="empresa" />{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div id="pay">
			<Choice label="Forma de pago" name="pago" bind:value={pay} options={[{ value: 'card', label: 'Tarjeta', fields: card }, { value: 'transfer', label: 'Transferencia', fields: transfer }, { value: 'cash', label: 'Efectivo' }]} />
		</div>
		<div id="notices">
			<Choice label="Avisos" multiple name="avisos" bind:value={notices} options={[{ value: 'mail', label: 'Correo' }, { value: 'call', label: 'Llamada', fields: call }]} />
		</div>
		<div id="fixed">
			<Choice label="Comprobante" multiple name="comprobante" value={['bill']} options={[{ value: 'bill', label: 'Factura', disabled: true, fields: locked }, { value: 'note', label: 'Nota' }]} />
		</div>
		<div id="account">
			<Choice label="Cuenta" name="cuenta" bind:value={account} error="Elige una cuenta." options={[{ value: 'person', label: 'Persona' }, { value: 'company', label: 'Empresa', fields: company }]} />
		</div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
	<button type="button" class="t-btn" id="product" onclick={() => (pay = 'transfer')}>Usar transferencia</button>
	<output id="value">{JSON.stringify([pay, notices])}</output>
</div>
