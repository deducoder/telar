<script lang="ts">
	import Field from '../../../components/Field/Field.svelte';
	import Toolbar from '../../../components/Toolbar/Toolbar.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let phone = $state<string | null>('55 1234 5678');
	let amount = $state<number | null>(80);
	let off = $state<number | null>(15);
	let people = $state<number | null>(12);
	let code = $state<string | null>('MURAL-27');
	let failed = $state(false);
	const RENEW =
		'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z';
</script>

<!-- Fields as a product writes them, in a phone -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	<div id="phone"><Field label="Teléfono" type="tel" prefix="+52" bind:value={phone} /></div>
	<div id="transfer"><Field label="Transferencia" type="money" currency="USD" showCurrency bind:value={amount} /></div>
	<div id="people"><Field label="Habitantes" type="number" bind:value={people} /></div>
	<output id="value">{JSON.stringify(people)}</output>
	<output id="amount">{JSON.stringify(amount)}</output>
	<div id="off"><Field label="Descuento" type="percent" bind:value={off} /></div>
	<output id="part">{JSON.stringify(off)}</output>
	<div id="checking"><Field label="Invitación" value="MURAL-27" checking="Revisando el código…" /></div>
	<div id="success"><Field label="Cupón" value="MURAL-27" success="Tienes 10 % de descuento." /></div>
	<div id="code"><Field label="Código" bind:value={code} action={{ icon: RENEW, label: 'Generar otro código', onclick: () => (code = 'MURAL-28') }} /></div>
	<div id="search"><Field label="Buscar" type="search" placeholder="Nombre o folio" /></div>
	<div id="toolbar"><Toolbar searchLabel="Buscar en la lista" search="mural" /></div>
	<div id="password"><Field label="Contraseña" type="password" value="mural-2026" help="Mínimo 8 caracteres." error={failed ? 'Mínimo 8 caracteres.' : undefined} submitted={failed} /></div>
	<div id="half"><Field label="Contraseña nueva" type="password" error="Usa 8 caracteres o más." /></div>
	<button type="button" id="fail" class="t-btn" onclick={() => (failed = true)}>Fallar</button>
</div>
