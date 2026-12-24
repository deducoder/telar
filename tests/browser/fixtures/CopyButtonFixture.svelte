<script lang="ts">
	import CopyButton from '../../../components/CopyButton/CopyButton.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;align-items:center;gap:16px"><CopyButton id="copy" value="hola@example.com" label="Copiar" /><span id="beside">hola@example.com</span></div>
	<div class="t-group"><div class="t-line"><span>hola@example.com<small>Correo</small></span><CopyButton id="icon" iconOnly value="hola@example.com" label="Copiar correo" /></div></div>
	<button type="button" id="open" class="t-btn t-btn--secondary" onclick={() => (open = true)}>Compartir</button>
	<Dialog bind:open title="Comparte tu código" confirmLabel="Listo">
		{#snippet message()}<CopyButton id="inside" small value="MURAL-27" label="Copiar" />{/snippet}
	</Dialog>
</div>
