<script lang="ts">
	import BottomAction from '../../../components/BottomAction/BottomAction.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Notice from '../../../components/Notice/Notice.svelte';

	/** The same four buttons, which wait: in a group that `window.group` turns off and on, in its legend, which a group never turns off, and off by themselves. */
	let { theme = 'light', off = 'yes' }: { theme?: string; off?: string } = $props();
	$effect(() => void Object.assign(window, { group: (next: string) => void (off = next) }));
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-240v-480h480v480z" /></svg>{/snippet}
{#snippet four(id: string, disabled: boolean)}
	<div id="button-{id}"><Button busy {disabled} busyLabel="Procesando el pago">Pagar</Button></div>
	<div id="icon-{id}"><IconButton busy {disabled} label="Copiar">{@render icon()}</IconButton></div>
	<div id="bottom-{id}"><BottomAction busy {disabled} label="Enviar" busyLabel="Enviando el pedido" /></div>
	<div id="notice-{id}"><Notice busy {disabled} tone="info" text="Activa los avisos" busyLabel="Activando…" onactivate={() => {}} /></div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<fieldset disabled={off === 'yes'} style="border:0;margin:0;padding:0">
		<legend id="legend"><Button busy>Guardar</Button></legend>
		<!-- The one that is off is an outer one too -->
		<fieldset style="border:0;margin:0;padding:0">{@render four('group', false)}</fieldset>
	</fieldset>
	{@render four('own', true)}
</div>
