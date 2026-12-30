<script lang="ts">
	import BottomAction from '../../../components/BottomAction/BottomAction.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-240v-480h480v480z" /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;align-items:flex-start;gap:16px">
	{#each [['off', false], ['off-waits', true]] as const as [id, busy] (id)}
		<div id="button-{id}"><Button disabled {busy} busyLabel="Procesando el pago">Pagar</Button></div>
		<div id="icon-{id}"><IconButton disabled {busy} label="Copiar">{@render icon()}</IconButton></div>
		<div id="link-{id}"><IconButton disabled {busy} label="Abrir" href="/otra">{@render icon()}</IconButton></div>
		<div id="bottom-{id}"><BottomAction disabled {busy} label="Enviar" busyLabel="Enviando el pedido" /></div>
		<div id="bottomlink-{id}"><BottomAction disabled {busy} label="Seguir" href="/otra" /></div>
	{/each}
	<!-- The one that is not off: when it shows its wait, the 300 ms of the others have passed too -->
	<div id="on"><Button busy busyLabel="Guardando">Guardar</Button></div>
</div>
