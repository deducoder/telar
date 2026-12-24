<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import CopyButton from '../../../components/CopyButton/CopyButton.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	/** Which button ends the sheet: the one that copies or a plain one, to compare. */
	let { theme = 'light', end = 'copy' }: { theme?: string; end?: 'copy' | 'plain' } = $props();
	let open = $state(false);
</script>

<!-- Where the boxes of Telar count what they hold: the button that copies counts as one, like any other -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div class="t-card" style="width:300px"><div class="t-card-foot" id="plain-alone"><Button variant="secondary">Copiar</Button></div></div>
	<div class="t-card" style="width:300px"><div class="t-card-foot" id="copy-alone"><CopyButton variant="secondary" value="MURAL-27" label="Copiar" /></div></div>
	<div class="t-card" style="width:300px"><div class="t-card-foot" id="copy-pair"><CopyButton variant="secondary" value="MURAL-27" label="Copiar" /><Button>Usar</Button></div></div>
	<div class="t-card" style="width:300px"><div class="t-card-foot" id="copies-pair"><CopyButton variant="secondary" value="MURAL-27" label="Copiar" /><CopyButton value="hola@example.com" label="Correo" /></div></div>
	<div class="t-opens"><label class="t-choice"><input class="t-check" type="checkbox" checked /><span>Compartir</span></label><div class="t-opens-fields" id="fields-plain"><fieldset><Button small>Copiar</Button></fieldset></div></div>
	<div class="t-opens"><label class="t-choice"><input class="t-check" type="checkbox" checked /><span>Compartir</span></label><div class="t-opens-fields" id="fields-copy"><fieldset><CopyButton small value="MURAL-27" label="Copiar" /></fieldset></div></div>
	<button type="button" id="open" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Compartir</button>
	<Sheet bind:open title="Compartir" closeLabel="Cerrar">
		<p>Comparte tu código.</p>
		{#if end === 'copy'}<CopyButton id="end" small value="MURAL-27" label="Copiar" />{:else}<Button id="end" small>Copiar</Button>{/if}
	</Sheet>
</div>
